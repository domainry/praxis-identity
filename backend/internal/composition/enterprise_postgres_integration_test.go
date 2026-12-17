package composition

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha1"
	"crypto/sha256"
	"database/sql"
	"encoding/base32"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-identity-sdk/browsergateway"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	accesspolicydomain "github.com/domainry/praxis-identity/internal/domain/accesspolicy"
	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
	delegationdomain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	rolemodel "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
	delegationhandlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	monitoringhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymonitoring"
	servicehttp "github.com/domainry/praxis-identity/internal/httpapi/serviceidentity"
	accesspolicy "github.com/domainry/praxis-identity/internal/runtimebindings/accesspolicy"
	delegationbindings "github.com/domainry/praxis-identity/internal/runtimebindings/resourcedelegation"
	rolebindings "github.com/domainry/praxis-identity/internal/runtimebindings/rolegovernance"
	"golang.org/x/net/dns/dnsmessage"
)

func exerciseTenantRolePublications(t *testing.T, handler http.Handler, origin, primary, secondary string) {
	t.Helper()
	base := identityhttp.RoleManagementBasePath
	const key = "same-role-in-two-tenants"
	send := func(token, method, path, operation, hash string, value any, expected int, output any) http.Header {
		t.Helper()
		var body []byte
		if value != nil {
			body, _ = json.Marshal(value)
		}
		request := httptest.NewRequest(method, path, bytes.NewReader(body))
		request.Header.Set("Authorization", "Bearer "+token)
		if value != nil {
			request.Header.Set("Origin", origin)
			request.Header.Set("Content-Type", "application/json")
		}
		if operation != "" {
			request.Header.Set("Idempotency-Key", operation)
			request.Header.Set("Builder-Task-ID", "role-test."+operation)
			request.Header.Set("Expected-Schema-Hash", hash)
		}
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code != expected {
			t.Fatalf("%s %s -> %d, want %d: %s", method, path, response.Code, expected, response.Body.String())
		}
		if output != nil && json.Unmarshal(response.Body.Bytes(), output) != nil {
			t.Fatalf("malformed role response for %s", path)
		}
		return response.Header()
	}
	create := func(token, name string) string {
		t.Helper()
		definition := map[string]any{"key": key, "name": name, "permissions": []any{}, "audience": "user", "assignment_mode": "manual", "risk_level": "normal"}
		send(token, http.MethodPost, base, "fixture-role-create", "empty", map[string]any{"role": definition, "business_reason": "Verify isolation of same named roles"}, http.StatusCreated, nil)
		var page struct {
			Items []struct {
				ID  string `json:"role_id"`
				Key string `json:"key"`
			} `json:"items"`
		}
		send(token, http.MethodGet, base+"?search="+key, "", "", nil, http.StatusOK, &page)
		if len(page.Items) != 1 || page.Items[0].Key != key {
			t.Fatalf("expected exactly one projected tenant role, got %+v", page.Items)
		}
		return page.Items[0].ID
	}
	first := create(primary, "Primary fixture role")
	second := create(secondary, "Secondary fixture role")
	if first == second {
		t.Fatal("tenant roles have the same identifier")
	}
	grantsPath := func(roleID string) string { return base + "/" + roleID + "/permissions" }
	hash := send(primary, http.MethodGet, grantsPath(first), "", "", nil, http.StatusOK, nil).Get("X-Resource-Hash")
	permission := rolemodel.Permission{PermissionKey: servicehttp.ManagementPermissionRead, DataScope: "owner"}
	var preview struct {
		Preview rolemodel.PreviewProof `json:"preview"`
	}
	send(primary, http.MethodPost, base+"/"+first+"/impact-preview", "", "", map[string]any{"schema_hash": hash, "operation": rolemodel.PublishPermissions, "permissions": []rolemodel.Permission{permission}}, http.StatusOK, &preview)
	publication := map[string]any{"permissions": []rolemodel.Permission{permission}, "business_reason": "Approve this exact role draft", "preview": preview.Preview}
	send(secondary, http.MethodPut, grantsPath(second), preview.Preview.ID, hash, publication, http.StatusConflict, nil)
	send(primary, http.MethodPut, grantsPath(first), preview.Preview.ID, hash, publication, http.StatusOK, nil)
	send(secondary, http.MethodGet, grantsPath(first), "", "", nil, http.StatusNotFound, nil)
	var grants []rolemodel.Permission
	send(secondary, http.MethodGet, grantsPath(second), "", "", nil, http.StatusOK, &grants)
	if len(grants) != 0 {
		t.Fatal("publication changed the same named role in the other tenant")
	}
}

func TestEnterpriseManagementWithPostgres(t *testing.T) {
	dsn := os.Getenv("PRAXIS_IDENTITY_ENTERPRISE_TEST_DSN")
	if strings.TrimSpace(dsn) == "" {
		t.Skip("isolated enterprise Identity PostgreSQL is not configured")
	}
	databaseURL, err := url.Parse(dsn)
	if err != nil || databaseURL.Scheme != "postgresql" || databaseURL.Hostname() != "127.0.0.1" ||
		!strings.HasPrefix(databaseURL.Path, "/praxis_identity_test_") || databaseURL.User == nil ||
		databaseURL.User.Username() != strings.TrimPrefix(databaseURL.Path, "/") {
		t.Fatal("enterprise Identity acceptance requires a dedicated loopback PostgreSQL database and matching role")
	}
	t.Setenv("APP_ENV", "development")
	t.Setenv("AUTH_DEFAULT_PASSWORD", developmentAdminPassword)
	t.Setenv("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED", "false")
	t.Setenv("AUTH_ISSUER", "http://127.0.0.1:31810")
	dns := newEnterpriseDomainDNSFixture(t)
	ctx := t.Context()
	host, err := databasehost.Open(ctx, databasehost.Config{Driver: "postgres", DSN: dsn, Schema: "public"})
	if err != nil {
		t.Fatal("open isolated PostgreSQL")
	}
	t.Cleanup(func() { _ = host.Close() })
	var empty bool
	if err := host.Database().QueryRowContext(ctx, `SELECT NOT EXISTS (SELECT 1 FROM pg_catalog.pg_tables WHERE schemaname = 'public')`).Scan(&empty); err != nil || !empty {
		t.Fatal("the test PostgreSQL database must start empty")
	}
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	tenants, err := databasehost.NewTenantCatalog(host)
	if err != nil {
		t.Fatal(err)
	}
	if err := tenants.Prepare(ctx, migrations); err != nil {
		t.Fatal(err)
	}
	config, err := initialTenantConfigFromEnvironment("tenant-default", "development")
	if err != nil {
		t.Fatal(err)
	}
	restore, err := configureIdentityModuleEnvironment(config, "development")
	if err != nil {
		t.Fatal(err)
	}
	defer restore()
	factory := newIdentityFactory()
	if err := ensureInitialTenant(ctx, factory, host, migrations, tenants, config); err != nil {
		t.Fatal(err)
	}
	application := identitysdk.ApplicationRef{TenantID: config.TenantID, ApplicationKey: identityApplicationKey}
	binding, err := factory.OpenWithDatabase(ctx, application, identityDatabaseHandle(host, migrations, tenants))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = binding.Close(context.Background()) })
	operations, ok := binding.(identitysdk.OperationsPersistenceBinding)
	if !ok {
		t.Fatal("Identity operations persistence is unavailable")
	}
	if err := operations.BindOperationsPersistence(); err != nil {
		t.Fatal(err)
	}
	if err := publishIdentityAdministratorRole(ctx, binding, nil); err != nil {
		t.Fatal(err)
	}
	t.Run("resource_delegation_identity_scope", func(t *testing.T) {
		directory, err := delegationbindings.NewIdentityDirectory(binding.Projection(), binding.Principals(), identityApplicationKey)
		if err != nil {
			t.Fatal(err)
		}
		tenantID, userID := string(config.TenantID), string(config.AdminUserID)
		if revision, err := directory.ResolveSubjectAuthorization(ctx, tenantID, userID); err != nil || revision == "" {
			t.Fatalf("the service request did not resolve its scoped human subject: %v", err)
		}
		if err := directory.ValidateServiceActor(ctx, delegationhandlers.ValidateServiceActorInput{TenantID: tenantID, ApplicationKey: userID}); !errors.Is(err, delegationdomain.ErrForbidden) {
			t.Fatalf("the human account was not rejected as a service actor: %v", err)
		}
		if _, err := directory.ResolveSubjectAuthorization(ctx, "other-tenant", userID); !errors.Is(err, delegationdomain.ErrForbidden) {
			t.Fatalf("the human account was not rejected outside its tenant: %v", err)
		}
	})
	assuranceBinding, ok := binding.(identitysdk.ActionAssuranceBinding)
	if !ok {
		t.Fatal("Identity Assurance binding is unavailable")
	}
	store := accesspolicy.NewChallengeStore(host.Database(), host.Profile(), host.Renderer())
	if err := store.Prepare(ctx, migrations); err != nil {
		t.Fatal(err)
	}
	assurance, err := accesspolicy.NewDecisionAssurance(store, assuranceBinding, binding.Projection())
	if err != nil {
		t.Fatal(err)
	}
	embedded, err := identityhttp.Mount(binding, nil)
	if err != nil {
		t.Fatal(err)
	}
	middleware, err := identityhttp.NewMiddleware(binding)
	if err != nil {
		t.Fatal(err)
	}
	const origin = "http://127.0.0.1:31800"
	const ssoFixtureOrigin = "https://console.praxis.example"
	const base = identityhttp.AccessPolicyManagementBasePath
	public := http.NewServeMux()
	public.Handle(base+"/", middleware.Authenticate(middleware.RequirePasswordChanged(identityhttp.AccessPolicyManagementAlias(embedded, assurance, origin))))
	public.Handle(identityhttp.AccountSecurityTOTPPath, identityhttp.AccountSecurityTOTPAlias(embedded))
	public.Handle(identityhttp.SSOManagementBasePath+"/", middleware.Authenticate(middleware.RequirePasswordChanged(identityhttp.SSOManagementAlias(embedded, []string{origin, ssoFixtureOrigin}))))
	roleProofs, err := rolebindings.NewPreviewProofs([]byte(strings.Repeat("a", 32)))
	if err != nil {
		t.Fatal(err)
	}
	roleHumans, err := rolebindings.NewHumanActors(binding.Projection(), identityApplicationKey)
	if err != nil {
		t.Fatal(err)
	}
	roleRoutes := middleware.Authenticate(middleware.RequirePasswordChanged(identityhttp.RoleManagementAlias(embedded, roleProofs, roleHumans, origin)))
	public.Handle(identityhttp.RoleManagementBasePath, roleRoutes)
	public.Handle(identityhttp.RoleManagementBasePath+"/", roleRoutes)
	identityhttp.HideDirectEnterpriseManagementRoutes(public)
	monitoringRecorder := monitoringdomain.NewRecorder()
	observedManagement := monitoringhttp.Observe(public, monitoringRecorder)
	observedBrowserOwner := monitoringhttp.Observe(embedded, monitoringRecorder)

	session, err := binding.Authentication().LoginWithPassword(ctx, identitysdk.PasswordLoginRequest{
		TenantID: config.TenantID, ApplicationKey: identityApplicationKey, Login: config.AdminLoginID, Password: config.AdminPassword,
	})
	if err != nil || session.AccessToken == "" || session.MustChangePassword {
		t.Fatal("isolated administrator could not sign in")
	}
	refresh := func(t *testing.T) {
		t.Helper()
		var err error
		session, err = binding.Authentication().RefreshSession(ctx, identitysdk.RefreshRequest{
			TenantID: config.TenantID, ApplicationKey: identityApplicationKey, RefreshToken: session.RefreshToken,
		})
		if err != nil || session.AccessToken == "" {
			t.Fatal("unable to refresh the isolated administrator session after the access change")
		}
	}
	requestWithToken := func(t *testing.T, accessToken, method, path, idempotencyKey string, body any) *httptest.ResponseRecorder {
		t.Helper()
		var content []byte
		if body != nil {
			var err error
			content, err = json.Marshal(body)
			if err != nil {
				t.Fatal("unable to encode enterprise fixture request")
			}
		}
		r := httptest.NewRequest(method, path, bytes.NewReader(content)).WithContext(ctx)
		r.Header.Set("Authorization", "Bearer "+accessToken)
		if body != nil {
			r.Header.Set("Content-Type", "application/json")
			r.Header.Set("Origin", origin)
		}
		if idempotencyKey != "" {
			r.Header.Set("Idempotency-Key", idempotencyKey)
		}
		if strings.Contains(path, "/decision") {
			r.Header.Set("X-Operation-Confirmation", "confirmed")
		}
		response := httptest.NewRecorder()
		observedManagement.ServeHTTP(response, r)
		return response
	}
	request := func(t *testing.T, method, path, idempotencyKey string, body any) *httptest.ResponseRecorder {
		return requestWithToken(t, session.AccessToken, method, path, idempotencyKey, body)
	}
	if t.Run("totp_self_service_disable", func(t *testing.T) {
		var enrollment struct {
			State    string `json:"state"`
			SetupKey string `json:"setup_key"`
		}
		readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
			"operation": "enroll", "current_password": config.AdminPassword,
		}), http.StatusOK, &enrollment)
		step := time.Now().Unix() / 30
		readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
			"operation": "confirm", "state": enrollment.State, "code": accessReviewFixtureTOTP(t, enrollment.SetupKey, step-1),
		}), http.StatusOK, nil)
		readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
			"operation": "disable", "current_password": config.AdminPassword, "code": accessReviewFixtureTOTP(t, enrollment.SetupKey, step-1),
		}), http.StatusForbidden, nil)
		readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
			"operation": "disable", "current_password": config.AdminPassword, "code": accessReviewFixtureTOTP(t, enrollment.SetupKey, step),
		}), http.StatusOK, nil)
	}); t.Failed() {
		return
	}

	var totpSetupKey string
	if t.Run("access_review", func(t *testing.T) {
		totpSetupKey = exerciseVerifiedAccessReview(t, request, refresh, host.Database(), config.AdminUserID, config.AdminPassword)
	}) {
		t.Run("login_policy", func(t *testing.T) {
			before := monitoringRecorder.Snapshot(time.Now())
			exerciseTenantLoginPolicy(t, request, observedBrowserOwner, origin, config, totpSetupKey)
			after := monitoringRecorder.Snapshot(time.Now())
			if after.Authentication.Good-before.Authentication.Good != 2 || after.Authentication.Bad-before.Authentication.Bad != 3 {
				t.Fatalf("password and TOTP observations did not capture the expected outcomes: before=%+v after=%+v", before.Authentication, after.Authentication)
			}
		})
	}
	const loginDomain = "enrollment-fixture.example.edu"
	if t.Run("enterprise_domain", func(t *testing.T) { exerciseVerifiedEnterpriseDomain(t, request, dns, loginDomain) }) {
		t.Run("saml_login", func(t *testing.T) {
			exerciseSAMLLogin(t, request, observedBrowserOwner, origin, ssoFixtureOrigin, loginDomain)
			observations := monitoringRecorder.Snapshot(time.Now())
			if observations.SSOCallbackAvailability != (monitoringdomain.Outcome{Total: 1, Good: 1}) || observations.SSOAuthentication.Bad == 0 {
				t.Fatalf("successful and denied SAML callbacks were not recorded correctly: availability=%+v requests=%+v", observations.SSOCallbackAvailability, observations.SSOAuthentication)
			}
		})
		t.Run("oidc_management_and_login_start", func(t *testing.T) {
			before := monitoringRecorder.Snapshot(time.Now())
			complete := exerciseOIDCLoginStart(t, request, observedBrowserOwner, origin, ssoFixtureOrigin, loginDomain)
			after := monitoringRecorder.Snapshot(time.Now())
			if after.SSOAuthentication.Good-before.SSOAuthentication.Good != 2 ||
				after.SSOCallbackAvailability != before.SSOCallbackAvailability || after.SSOManagementWrite.Good-before.SSOManagementWrite.Good != 1 {
				t.Fatal("two OIDC starts and one management write must not add a completed callback")
			}
			if os.Getenv("PRAXIS_TEST_LOCAL_OIDC") == "1" {
				t.Run("signed_callback", complete)
			}
		})
		t.Run("tenant_domain_isolation", func(t *testing.T) {
			other := config
			other.TenantID = "tenant-secondary"
			other.InvocationID = "praxis-identity-secondary-tenant"
			other.OrganizationID = "organization-secondary"
			other.OrganizationCode = "SECONDARY"
			other.OrganizationName = "Secondary Organization"
			other.AdminUserID = "user-secondary-admin"
			other.AdminLoginID = "secondary-admin@example.com"
			if err := ensureInitialTenant(ctx, factory, host, migrations, tenants, other); err != nil {
				t.Fatal("unable to provision the second fixture tenant:", err)
			}
			secondaryBinding, err := factory.OpenWithDatabase(ctx, identitysdk.ApplicationRef{
				TenantID: other.TenantID, ApplicationKey: identityApplicationKey,
			}, identityDatabaseHandle(host, migrations, tenants))
			if err != nil {
				t.Fatal("unable to open the second fixture tenant:", err)
			}
			t.Cleanup(func() { _ = secondaryBinding.Close(context.Background()) })
			secondaryOperations, ok := secondaryBinding.(identitysdk.OperationsPersistenceBinding)
			if !ok {
				t.Fatal("operations persistence is unavailable for the second fixture tenant")
			}
			if err := secondaryOperations.BindOperationsPersistence(); err != nil {
				t.Fatal(err)
			}
			if err := publishIdentityAdministratorRole(ctx, secondaryBinding, nil); err != nil {
				t.Fatal(err)
			}
			secondary, err := secondaryBinding.Authentication().LoginWithPassword(ctx, identitysdk.PasswordLoginRequest{
				TenantID: other.TenantID, ApplicationKey: identityApplicationKey, Login: other.AdminLoginID, Password: other.AdminPassword,
			})
			if err != nil || secondary.AccessToken == "" || secondary.MustChangePassword {
				t.Fatal("the second fixture administrator could not sign in")
			}
			const domainsPath = identityhttp.SSOManagementBasePath + "/domains"
			const otherDomain = "secondary-fixture.example.edu"
			readReviewResponse(t, requestWithToken(t, secondary.AccessToken, http.MethodPost, domainsPath, "fixture-create-domain", map[string]string{
				"domain": otherDomain,
			}), http.StatusCreated, nil)
			type domainProjection struct {
				Domain string `json:"domain"`
			}
			var primaryDomains, secondaryDomains []domainProjection
			readReviewResponse(t, request(t, http.MethodGet, domainsPath, "", nil), http.StatusOK, &primaryDomains)
			readReviewResponse(t, requestWithToken(t, secondary.AccessToken, http.MethodGet, domainsPath, "", nil), http.StatusOK, &secondaryDomains)
			if len(primaryDomains) != 1 || primaryDomains[0].Domain != loginDomain ||
				len(secondaryDomains) != 1 || secondaryDomains[0].Domain != otherDomain {
				t.Fatal("each administrator must see only the SSO domain of their own tenant")
			}
			t.Run("roles_with_the_same_key_are_isolated", func(t *testing.T) {
				actions, err := servicehttp.ManagementActions()
				if err != nil {
					t.Fatal(err)
				}
				permissions, err := servicehttp.ManagementPermissionDefinitions(actions)
				if err != nil {
					t.Fatal(err)
				}
				if err := bindManagementPermissionUsages(binding, actions, nil); err != nil {
					t.Fatal(err)
				}
				if err := publishPraxisIdentityPermissions(ctx, binding, servicehttp.ManagementPermissionSourceOwner(), permissions); err != nil {
					t.Fatal(err)
				}
				if err := publishIdentityAdministratorRole(ctx, binding, servicehttp.ManagementPermissionKeys(actions)); err != nil {
					t.Fatal(err)
				}
				refresh(t)
				secondary, err = binding.Authentication().RefreshSession(ctx, identitysdk.RefreshRequest{
					TenantID: other.TenantID, ApplicationKey: identityApplicationKey, RefreshToken: secondary.RefreshToken,
				})
				if err != nil || secondary.AccessToken == "" {
					t.Fatal("unable to refresh the second fixture administrator session after the access change")
				}
				exerciseTenantRolePublications(t, public, origin, session.AccessToken, secondary.AccessToken)
			})
		})
	}
	t.Run("shared_subject_tenant_switch", func(t *testing.T) {
		for index, tenant := range []identitysdk.TenantID{"tenant-switch-first", "tenant-switch-second"} {
			fixture := config
			fixture.TenantID = tenant
			fixture.InvocationID = "fixture-" + string(tenant)
			fixture.OrganizationID = "org-" + string(tenant)
			fixture.OrganizationName = "Switch fixture " + fmt.Sprint(index+1)
			fixture.OrganizationCode = fmt.Sprintf("SWITCH%d", index+1)
			fixture.AdminUserID = "user-switch-acceptance"
			fixture.AdminLoginID = "tenant-switch@example.com"
			if err := ensureInitialTenant(ctx, factory, host, migrations, tenants, fixture); err != nil {
				t.Fatal("provision isolated shared subject tenant:", err)
			}
			tenantBinding, err := factory.OpenWithDatabase(ctx, identitysdk.ApplicationRef{TenantID: tenant, ApplicationKey: identityApplicationKey}, identityDatabaseHandle(host, migrations, tenants))
			if err != nil {
				t.Fatal("open the tenant fixture for permission publication:", err)
			}
			t.Cleanup(func() { _ = tenantBinding.Close(context.Background()) })
			operations, ok := tenantBinding.(identitysdk.OperationsPersistenceBinding)
			if !ok {
				t.Fatal("tenant fixture operations persistence is unavailable")
			}
			if err := operations.BindOperationsPersistence(); err != nil {
				t.Fatal(err)
			}
			if err := publishIdentityAdministratorRole(ctx, tenantBinding, nil); err != nil {
				t.Fatal("publish the fixture tenant administrator permissions:", err)
			}
		}
		browser := newEnterpriseBrowserGateway(t, embedded)
		login := enterpriseBrowserPost(t, browser, origin+"/api/auth/login", map[string]string{
			"login": "tenant-switch@example.com", "password": config.AdminPassword,
		})
		var selection struct {
			Status      string                         `json:"status"`
			Memberships []identitysdk.TenantMembership `json:"tenant_memberships"`
		}
		readReviewResponse(t, login, http.StatusOK, &selection)
		if selection.Status != "tenant_selection_required" || len(selection.Memberships) != 2 {
			t.Fatalf("shared account must require tenant selection, status=%s memberships=%d", selection.Status, len(selection.Memberships))
		}
		fixtureCookie := func(response *httptest.ResponseRecorder, name string) *http.Cookie {
			t.Helper()
			for _, cookie := range response.Result().Cookies() {
				if cookie.Name == name && cookie.HttpOnly && cookie.Value != "" {
					return cookie
				}
			}
			t.Fatal("tenant flow omitted its HttpOnly credential")
			return nil
		}
		var current identitysdk.AuthSession
		cookie := fixtureCookie(login, browsergateway.DefaultTenantSelectionCookieName)
		domainsPath := identityhttp.SSOManagementBasePath + "/domains"
		firstRead := true
		for _, target := range []identitysdk.TenantID{"tenant-switch-first", "tenant-switch-second", "tenant-switch-first"} {
			body, err := json.Marshal(map[string]string{"tenant_id": string(target)})
			if err != nil {
				t.Fatal("encode tenant selection fixture")
			}
			request := httptest.NewRequest(http.MethodPost, origin+"/api/auth/session/tenant", bytes.NewReader(body))
			request.Header.Set("Content-Type", "application/json")
			request.AddCookie(cookie)
			if current.AccessToken != "" {
				request.Header.Set("Authorization", "Bearer "+current.AccessToken)
			}
			result := httptest.NewRecorder()
			browser.ServeHTTP(result, request)
			var next identitysdk.AuthSession
			readReviewResponse(t, result, http.StatusOK, &next)
			if next.TenantID != string(target) || next.User.UserID != "user-switch-acceptance" || next.AccessToken == "" ||
				next.RefreshToken != "" || len(next.TenantMemberships) != 2 || next.SessionID == current.SessionID {
				t.Fatalf("tenant transition must rotate the session and retain authorized choices, target=%s membership_count=%d", target, len(next.TenantMemberships))
			}
			updatedCookie := fixtureCookie(result, browsergateway.DefaultRefreshCookieName)
			if updatedCookie.Value == cookie.Value {
				t.Fatal("the tenant transition did not rotate the browser credential")
			}
			if current.AccessToken != "" {
				if _, err := binding.Authentication().CurrentSession(ctx, identitysdk.CurrentSessionRequest{AccessToken: current.AccessToken}); err == nil {
					t.Fatal("the previous tenant session remained active after the switch")
				}
			}
			current, cookie = next, updatedCookie
			const ownerCallback = origin + "/api/identity/v1/auth/callback"
			const verifier = "tenant-switch-fixture-pkce-verifier-43-characters"
			challenge := sha256.Sum256([]byte(verifier))
			query := url.Values{"client_id": {string(identityApplicationKey)}, "redirect_uri": {ownerCallback},
				"state": {"tenant-switch-fixture"}, "code_challenge": {base64.RawURLEncoding.EncodeToString(challenge[:])}, "code_challenge_method": {"S256"}}
			authorize := httptest.NewRequest(http.MethodGet, origin+"/api/auth/authorize?"+query.Encode(), nil)
			authorize.AddCookie(cookie)
			authorization := httptest.NewRecorder()
			browser.ServeHTTP(authorization, authorize)
			readReviewResponse(t, authorization, http.StatusSeeOther, nil)
			destination, err := url.Parse(authorization.Header().Get("Location"))
			if err != nil || destination.Query().Get("code") == "" {
				t.Fatal("Console did not issue an Identity audience authorization code")
			}
			ownerSession, err := binding.Authentication().ExchangeAuthorizationCode(ctx, identitysdk.ExchangeAuthorizationCodeRequest{
				TenantID: target, ApplicationKey: identityApplicationKey, ReturnURL: ownerCallback,
				Code: destination.Query().Get("code"), CodeVerifier: verifier,
			})
			if err != nil {
				t.Fatal("owner session for the selected tenant failed:", err)
			}
			expectedDomain := string(target) + ".example.edu"
			if firstRead || target == "tenant-switch-second" {
				readReviewResponse(t, requestWithToken(t, ownerSession.AccessToken, http.MethodPost, domainsPath, "fixture-create-"+string(target), map[string]string{"domain": expectedDomain}), http.StatusCreated, nil)
				firstRead = false
			}
			var domains []struct{ Domain string }
			readReviewResponse(t, requestWithToken(t, ownerSession.AccessToken, http.MethodGet, domainsPath, "", nil), http.StatusOK, &domains)
			if len(domains) != 1 || domains[0].Domain != expectedDomain {
				t.Fatal("the same account must see only the selected tenant's SSO domain")
			}
		}
		refresh := httptest.NewRequest(http.MethodPost, origin+"/api/auth/refresh", strings.NewReader("{}"))
		refresh.Header.Set("Content-Type", "application/json")
		refresh.AddCookie(cookie)
		refreshed := httptest.NewRecorder()
		browser.ServeHTTP(refreshed, refresh)
		var afterReload identitysdk.AuthSession
		readReviewResponse(t, refreshed, http.StatusOK, &afterReload)
		if afterReload.TenantID != current.TenantID || afterReload.SessionID != current.SessionID || len(afterReload.TenantMemberships) != 2 {
			t.Fatal("browser refresh did not preserve the active tenant and available choices")
		}
	})
}

type identityFixtureRequest func(t *testing.T, method, path, idempotencyKey string, body any) *httptest.ResponseRecorder

func exerciseOIDCLoginStart(t *testing.T, request identityFixtureRequest, owner http.Handler, origin, callbackOrigin, loginDomain string) func(*testing.T) {
	t.Helper()
	const providerKey = "corporate_oidc"
	const providerBase = "/api/auth/providers/" + providerKey
	const issuer = "https://oidc-idp.example.edu"
	const clientID = "praxis-console-oidc-fixture"
	const scope = "openid profile email"
	const secret = "ephemeral-oidc-fixture-secret"
	callback := callbackOrigin + providerBase + "/callback"
	var saved struct {
		Provider struct {
			Enabled                bool   `json:"enabled"`
			ClientSecretConfigured bool   `json:"client_secret_configured"`
			RedirectURL            string `json:"redirect_url"`
		} `json:"provider"`
	}
	result := request(t, http.MethodPut, identityhttp.SSOManagementBasePath+"/providers/"+providerKey, "fixture-save-oidc", map[string]any{
		"expected_revision": 0, "label": "Corporate OIDC", "type": "oidc",
		"issuer": issuer, "auth_url": issuer + "/authorize", "token_url": issuer + "/token", "scope": scope,
		"client_id": clientID, "client_secret": secret, "redirect_url": callback, "auto_create_users": true, "default_role_key": "member", "role_mappings": []any{},
	})
	readReviewResponse(t, result, http.StatusOK, &saved)
	if !saved.Provider.Enabled || !saved.Provider.ClientSecretConfigured || saved.Provider.RedirectURL != callback ||
		bytes.Contains(result.Body.Bytes(), []byte(secret)) {
		t.Fatal("the OIDC configuration did not preserve the callback and project credentials safely")
	}

	browser := newEnterpriseBrowserGateway(t, owner)
	returnURL := origin + "/auth/callback"
	var challenge identitysdk.ProviderChallenge
	for i := range 2 {
		var started identitysdk.ProviderChallenge
		readReviewResponse(t, enterpriseBrowserPost(t, browser, origin+providerBase+"/start", map[string]string{
			"return_url": returnURL, "enterprise_domain": loginDomain,
		}), http.StatusOK, &started)
		authorization, err := url.Parse(started.AuthURL)
		if err != nil || authorization.Scheme+"://"+authorization.Host+authorization.Path != issuer+"/authorize" {
			t.Fatal("the OIDC authorization endpoint does not match the tenant provider")
		}
		query := authorization.Query()
		if started.Provider != providerKey || started.State == "" || query.Get("state") != started.State ||
			query.Get("response_type") != "code" || query.Get("nonce") == "" || query.Get("code_challenge_method") != "S256" ||
			len(query.Get("code_challenge")) != 43 || query.Get("client_id") != clientID || query.Get("redirect_uri") != callback ||
			query.Get("scope") != scope || strings.Contains(started.AuthURL, secret) {
			t.Fatal("the OIDC redirect did not contain the expected code flow, nonce and PKCE")
		}
		if i > 0 && started.State == challenge.State {
			t.Fatal("consecutive enterprise sign-ins must produce distinct states")
		}
		challenge = started
	}
	return func(t *testing.T) {
		exerciseOIDCExchange(t, browser, challenge, issuer, clientID, secret, callback, returnURL, loginDomain)
	}
}

func exerciseTenantLoginPolicy(t *testing.T, request identityFixtureRequest, owner http.Handler, origin string, config InitialTenantConfig, totpSetupKey string) {
	t.Helper()
	const path = identityhttp.SSOManagementBasePath + "/login-policy"
	type policy struct {
		LocalPasswordEnabled   bool  `json:"local_password_enabled"`
		RequireMFAWhenEnrolled bool  `json:"require_mfa_when_enrolled"`
		Revision               int64 `json:"revision"`
	}
	var before, current policy
	readReviewResponse(t, request(t, http.MethodGet, path, "", nil), http.StatusOK, &before)
	save := func(id string, localPassword, requireMFA bool, revision int64) *httptest.ResponseRecorder {
		return request(t, http.MethodPut, path, id, map[string]any{
			"local_password_enabled": localPassword, "require_mfa_when_enrolled": requireMFA, "expected_revision": revision,
		})
	}
	readReviewResponse(t, save("fixture-policy-lockout", false, true, before.Revision), http.StatusConflict, nil)
	readReviewResponse(t, save("fixture-policy-publish", true, true, before.Revision), http.StatusOK, &current)
	if !current.LocalPasswordEnabled || !current.RequireMFAWhenEnrolled || current.Revision != before.Revision+1 {
		t.Fatal("published tenant policy must keep password recovery and require the enrolled factor")
	}
	readReviewResponse(t, save("fixture-policy-stale", true, false, before.Revision), http.StatusConflict, nil)
	var persisted policy
	readReviewResponse(t, request(t, http.MethodGet, path, "", nil), http.StatusOK, &persisted)
	if persisted != current {
		t.Fatal("login policy did not round-trip from PostgreSQL")
	}

	browser := newEnterpriseBrowserGateway(t, owner)
	login := enterpriseBrowserPost(t, browser, origin+"/api/auth/login", map[string]string{
		"login": config.AdminLoginID, "password": config.AdminPassword,
	})
	var outcome identitysdk.AuthenticationOutcome
	readReviewResponse(t, login, http.StatusOK, &outcome)
	if outcome.Status != identitysdk.AuthenticationStatusChallengeRequired || outcome.Challenge == nil ||
		outcome.Challenge.Type != "totp" || outcome.Challenge.Purpose != "login_mfa" || outcome.Challenge.State == "" ||
		outcome.Session != nil || len(login.Result().Cookies()) != 0 || bytes.Contains(login.Body.Bytes(), []byte(`"access_token"`)) {
		t.Fatal("the enrolled administrator must complete TOTP before receiving a browser session")
	}
	var signedIn identitysdk.AuthSession
	verifyURL := origin + "/api/auth/providers/" + url.PathEscape(outcome.Challenge.Provider) + "/verify"
	input := map[string]string{
		"state": outcome.Challenge.State,
		"code":  accessReviewFixtureTOTP(t, totpSetupKey, time.Now().Unix()/30+1),
	}
	ownerRequest := func(application, credential string) *httptest.ResponseRecorder {
		body, err := json.Marshal(map[string]string{"application_key": application, "state": input["state"], "code": input["code"]})
		if err != nil {
			t.Fatal("encode application verification fixture")
		}
		r := httptest.NewRequest(http.MethodPost, "/identity/browser/providers/"+url.PathEscape(outcome.Challenge.Provider)+"/verify", bytes.NewReader(body))
		r.Header.Set("Content-Type", "application/json")
		if credential != "" {
			r.Header.Set("Authorization", "Bearer "+credential)
		}
		response := httptest.NewRecorder()
		owner.ServeHTTP(response, r)
		return response
	}
	readReviewResponse(t, ownerRequest("praxis-console", ""), http.StatusUnauthorized, nil)
	readReviewResponse(t, ownerRequest("praxis-control", "praxis-control-local-browser-credential-2026"), http.StatusForbidden, nil)
	verify := enterpriseBrowserPost(t, browser, verifyURL, input)
	readReviewResponse(t, verify, http.StatusOK, &signedIn)
	if signedIn.TenantID != string(config.TenantID) || signedIn.AccessToken == "" || signedIn.RefreshToken != "" ||
		signedIn.AssuranceLevel != "urn:domainry:acr:2" || !slices.Contains(signedIn.AuthenticationMethods, "totp") {
		t.Fatal("successful TOTP must issue only the access credential in the response")
	}
	repeated := enterpriseBrowserPost(t, browser, verifyURL, input)
	readReviewResponse(t, repeated, http.StatusForbidden, nil)
	if len(repeated.Result().Cookies()) != 0 {
		t.Fatal("a consumed login challenge must not mint another browser session")
	}
	for _, cookie := range verify.Result().Cookies() {
		if cookie.Name == browsergateway.DefaultRefreshCookieName && cookie.HttpOnly && cookie.Value != "" {
			return
		}
	}
	t.Fatal("successful TOTP must place the refresh credential in an HttpOnly cookie")
}

func enterpriseBrowserPost(t *testing.T, handler http.Handler, target string, input map[string]string) *httptest.ResponseRecorder {
	t.Helper()
	payload, err := json.Marshal(input)
	if err != nil {
		t.Fatal("encode enterprise test browser request")
	}
	request := httptest.NewRequest(http.MethodPost, target, bytes.NewReader(payload))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}

func exerciseVerifiedAccessReview(t *testing.T, request identityFixtureRequest, refresh func(*testing.T), database *sql.DB, administratorID, administratorPassword string) string {
	const base = identityhttp.AccessPolicyManagementBasePath
	var enrollment struct {
		State    string `json:"state"`
		SetupKey string `json:"setup_key"`
	}
	readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
		"operation": "enroll", "current_password": administratorPassword,
	}), http.StatusOK, &enrollment)
	step := time.Now().Unix() / 30
	var factor struct{ Enabled bool }
	readReviewResponse(t, request(t, http.MethodPost, identityhttp.AccountSecurityTOTPPath, "", map[string]string{
		"operation": "confirm", "state": enrollment.State, "code": accessReviewFixtureTOTP(t, enrollment.SetupKey, step-1),
	}), http.StatusOK, &factor)
	if !factor.Enabled {
		t.Fatal("the isolated verification factor is not enabled")
	}

	type reviewItem struct {
		ID        string `json:"review_item_id"`
		UserID    string `json:"user_id"`
		Status    string `json:"status"`
		Version   int64  `json:"version"`
		Decision  string `json:"decision"`
		ExpiresAt string `json:"expires_at"`
	}
	var review struct {
		Items []reviewItem `json:"items"`
	}
	now := time.Now().UTC().Truncate(time.Second)
	readReviewResponse(t, request(t, http.MethodPost, base+"/reviews", "fixture-create", map[string]string{
		"period_start": now.Add(-24 * time.Hour).Format(time.RFC3339),
		"period_end":   now.Format(time.RFC3339),
		"due_at":       now.Add(24 * time.Hour).Format(time.RFC3339),
	}), http.StatusCreated, &review)
	if len(review.Items) == 0 {
		t.Fatal("the development administrator has no reviewable assignment")
	}
	itemIndex := slices.IndexFunc(review.Items, func(item reviewItem) bool { return item.UserID == administratorID })
	if itemIndex == -1 {
		t.Fatal("review did not include the isolated administrator assignment")
	}
	item := review.Items[itemIndex]
	decisionPath := base + "/review-items/" + item.ID + "/decision"
	const key = "fixture-expiry-decision"
	expiry := now.Add(7 * 24 * time.Hour).Format(time.RFC3339)
	type decision struct {
		Decision         string `json:"decision"`
		Reason           string `json:"reason"`
		ExpectedVersion  int64  `json:"expected_version"`
		ExpiresAt        string `json:"expires_at"`
		ChallengeState   string `json:"challenge_state,omitempty"`
		VerificationCode string `json:"verification_code,omitempty"`
	}
	input := decision{Decision: "set_expiry", Reason: "棚卸しのため付与期限を設定", ExpectedVersion: item.Version, ExpiresAt: expiry}
	readReviewResponse(t, request(t, http.MethodPost, decisionPath, key, input), http.StatusForbidden, nil)
	readReviewResponse(t, request(t, http.MethodPost, "/identity/access-review-items/"+item.ID+"/decision", key, input), http.StatusNotFound, nil)
	var challenge struct {
		State string `json:"state"`
	}
	readReviewResponse(t, request(t, http.MethodPost, decisionPath+"/challenge", key, input), http.StatusOK, &challenge)
	if challenge.State == "" {
		t.Fatal("Identity did not return verification state")
	}
	input.ChallengeState, input.VerificationCode = challenge.State, accessReviewFixtureTOTP(t, enrollment.SetupKey, time.Now().Unix()/30)
	retargeted := input
	retargeted.ExpiresAt = now.Add(14 * 24 * time.Hour).Format(time.RFC3339)
	readReviewResponse(t, request(t, http.MethodPost, decisionPath, key, retargeted), http.StatusForbidden, nil)
	readReviewResponse(t, request(t, http.MethodPost, decisionPath, "other-idempotency-key", input), http.StatusForbidden, nil)
	var applied struct{ Item reviewItem }
	result := request(t, http.MethodPost, decisionPath, key, input)
	readReviewResponse(t, result, http.StatusOK, &applied)
	if applied.Item.ID != item.ID || applied.Item.Status != "completed" || applied.Item.Version != item.Version+1 ||
		applied.Item.Decision != input.Decision || applied.Item.ExpiresAt != expiry {
		t.Fatal("the response does not reflect the verified access change")
	}
	if bytes.Contains(result.Body.Bytes(), []byte(challenge.State)) || bytes.Contains(result.Body.Bytes(), []byte(`"verification_code"`)) ||
		bytes.Contains(result.Body.Bytes(), []byte(`"setup_key"`)) {
		t.Fatal("verification material was reflected in the decision response")
	}
	refresh(t)
	readReviewResponse(t, request(t, http.MethodPost, decisionPath, key, input), http.StatusForbidden, nil)
	var consumed bool
	if err := database.QueryRowContext(t.Context(), `SELECT consumed_at_ms IS NOT NULL FROM public.praxis_identity_access_policy_challenges WHERE state_digest = $1`,
		accesspolicydomain.ChallengeStateDigest(challenge.State)).Scan(&consumed); err != nil || !consumed {
		t.Fatal("the challenge did not persist its one-time consumption")
	}
	var persisted struct {
		Items []struct{ Items []reviewItem }
	}
	readReviewResponse(t, request(t, http.MethodGet, base+"/reviews", "", nil), http.StatusOK, &persisted)
	if len(persisted.Items) != 1 || len(persisted.Items[0].Items) == 0 {
		t.Fatal("the authorized review is missing on readback")
	}
	for _, stored := range persisted.Items[0].Items {
		if stored == applied.Item {
			return enrollment.SetupKey
		}
	}
	t.Fatal("the verified change was not persisted")
	return ""
}

func exerciseVerifiedEnterpriseDomain(t *testing.T, request identityFixtureRequest, fixture *enterpriseDomainDNSFixture, domainName string) {
	const domainsPath = identityhttp.SSOManagementBasePath + "/domains"
	type domainProjection struct {
		ID            string `json:"domain_id"`
		Domain        string `json:"domain"`
		Status        string `json:"status"`
		Revision      int64  `json:"revision"`
		DNSRecordName string `json:"dns_record_name"`
		DNSValue      string `json:"dns_record_value"`
		VerifiedAt    string `json:"verified_at"`
		VerifiedUntil string `json:"verified_until"`
	}
	var pending domainProjection
	readReviewResponse(t, request(t, http.MethodPost, domainsPath, "fixture-create-domain", map[string]string{"domain": domainName}), http.StatusCreated, &pending)
	if pending.ID == "" || pending.Status != "pending" || pending.Revision != 1 || pending.DNSRecordName != "_domainry-challenge."+domainName || pending.DNSValue == "" {
		t.Fatal("the embedded Identity did not issue a pending DNS challenge")
	}
	verifyPath := domainsPath + "/" + pending.ID + "/verify"
	input := map[string]int64{"expected_revision": pending.Revision}
	fixture.records.Store(pending.DNSRecordName+".", "unrelated TXT record")
	failed := request(t, http.MethodPost, verifyPath, "fixture-dns-missing-record", input)
	readReviewResponse(t, failed, http.StatusBadRequest, nil)
	if !bytes.Contains(failed.Body.Bytes(), []byte(`"auth.enterprise_domain_dns_record_missing"`)) {
		t.Fatal("an unrelated TXT record did not fail verification")
	}
	fixture.records.Store(pending.DNSRecordName+".", pending.DNSValue)
	verified := request(t, http.MethodPost, verifyPath, "fixture-dns-verify", input)
	var applied domainProjection
	readReviewResponse(t, verified, http.StatusOK, &applied)
	verifiedAt, startErr := time.Parse(time.RFC3339Nano, applied.VerifiedAt)
	verifiedUntil, endErr := time.Parse(time.RFC3339Nano, applied.VerifiedUntil)
	operationID := verified.Header().Get("Operation-ID")
	if applied.ID != pending.ID || applied.Domain != pending.Domain || applied.Status != "verified" || applied.Revision != pending.Revision+1 ||
		startErr != nil || endErr != nil || !verifiedUntil.After(verifiedAt) || operationID == "" {
		t.Fatal("the persisted DNS verification does not match the pending challenge")
	}
	fixture.records.Delete(pending.DNSRecordName + ".")
	replay := request(t, http.MethodPost, verifyPath, "fixture-dns-verify", input)
	var replayed domainProjection
	readReviewResponse(t, replay, http.StatusOK, &replayed)
	if replayed != applied || replay.Header().Get("Idempotency-Replayed") != "true" || replay.Header().Get("Operation-ID") != operationID {
		t.Fatal("replay did not return the durable verification result")
	}
	readReviewResponse(t, request(t, http.MethodPost, verifyPath, "fixture-stale-dns-verify", input), http.StatusConflict, nil)
	var domains []domainProjection
	readReviewResponse(t, request(t, http.MethodGet, domainsPath, "", nil), http.StatusOK, &domains)
	if len(domains) != 1 || domains[0] != applied {
		t.Fatal("the verified domain did not round-trip from PostgreSQL")
	}
}

type enterpriseDomainDNSFixture struct {
	records sync.Map
}

func newEnterpriseDomainDNSFixture(t *testing.T) *enterpriseDomainDNSFixture {
	t.Helper()
	fixture := &enterpriseDomainDNSFixture{}
	previousResolver := net.DefaultResolver
	net.DefaultResolver = &net.Resolver{PreferGo: true, Dial: func(ctx context.Context, _, _ string) (net.Conn, error) {
		client, server := net.Pipe()
		go func() {
			defer server.Close()
			_ = server.SetDeadline(time.Now().Add(5 * time.Second))
			fixture.answerDNS(server)
		}()
		return client, nil
	}}
	t.Cleanup(func() { net.DefaultResolver = previousResolver })
	return fixture
}

func (fixture *enterpriseDomainDNSFixture) answerDNS(conn net.Conn) {
	var size [2]byte
	if _, err := io.ReadFull(conn, size[:]); err != nil {
		return
	}
	message := make([]byte, binary.BigEndian.Uint16(size[:]))
	if _, err := io.ReadFull(conn, message); err != nil {
		return
	}
	var request dnsmessage.Message
	if request.Unpack(message) != nil || len(request.Questions) != 1 {
		return
	}
	question := request.Questions[0]
	response := dnsmessage.Message{
		Header:    dnsmessage.Header{ID: request.ID, Response: true, Authoritative: true, RCode: dnsmessage.RCodeNameError},
		Questions: request.Questions,
	}
	if text, found := fixture.records.Load(question.Name.String()); found && question.Type == dnsmessage.TypeTXT && question.Class == dnsmessage.ClassINET {
		response.Header.RCode = dnsmessage.RCodeSuccess
		response.Answers = []dnsmessage.Resource{{
			Header: dnsmessage.ResourceHeader{Name: question.Name, Type: question.Type, Class: question.Class, TTL: 1},
			Body:   &dnsmessage.TXTResource{TXT: []string{text.(string)}},
		}}
	}
	payload, err := response.Pack()
	if err != nil {
		return
	}
	binary.BigEndian.PutUint16(size[:], uint16(len(payload)))
	_, _ = conn.Write(append(size[:], payload...))
}

func readReviewResponse(t *testing.T, response *httptest.ResponseRecorder, status int, result any) {
	t.Helper()
	if response.Code != status {
		var failure struct{ Code string }
		_ = json.Unmarshal(response.Body.Bytes(), &failure)
		t.Fatalf("HTTP status=%d, want %d, stable code=%q", response.Code, status, failure.Code)
	}
	if result != nil && json.Unmarshal(response.Body.Bytes(), result) != nil {
		t.Fatal("access-review response did not match the fixture contract")
	}
}

func accessReviewFixtureTOTP(t *testing.T, setupKey string, step int64) string {
	t.Helper()
	key, err := base32.StdEncoding.WithPadding(base32.NoPadding).DecodeString(setupKey)
	if err != nil || len(key) != 20 {
		t.Fatal("invalid TOTP setup key for the isolated fixture")
	}
	var counter [8]byte
	binary.BigEndian.PutUint64(counter[:], uint64(step))
	mac := hmac.New(sha1.New, key)
	_, _ = mac.Write(counter[:])
	digest := mac.Sum(nil)
	offset := digest[len(digest)-1] & 15
	return fmt.Sprintf("%06d", (binary.BigEndian.Uint32(digest[offset:offset+4])&0x7fffffff)%1_000_000)
}
