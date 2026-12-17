package composition

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	servicehttp "github.com/domainry/praxis-identity/internal/httpapi/serviceidentity"
	rolebindings "github.com/domainry/praxis-identity/internal/runtimebindings/rolegovernance"
)

func TestDevelopmentIdentityBrowserApplicationIncludesConsolePreviewCallback(t *testing.T) {
	for _, callback := range []string{
		"http://127.0.0.1:31800/api/identity/v1/auth/callback",
		"http://127.0.0.1:5173/api/identity/v1/auth/callback",
		"http://localhost:5173/api/identity/v1/auth/callback",
	} {
		if !strings.Contains(developmentBrowserApplications, callback) {
			t.Fatalf("development Identity browser application is missing exact callback %q", callback)
		}
	}
}

func TestInitialTenantBootstrapCreatesUsableLeastScopedDevelopmentAdministrator(t *testing.T) {
	t.Setenv("APP_ENV", "development")
	t.Setenv("AUTH_DEFAULT_PASSWORD", developmentAdminPassword)
	t.Setenv("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED", "false")
	dsn := os.Getenv("PRAXIS_IDENTITY_TEST_POSTGRES_DSN")
	schema := os.Getenv("PRAXIS_IDENTITY_TEST_POSTGRES_SCHEMA")
	if dsn == "" || schema == "" {
		t.Skip("isolated PostgreSQL test schema is not configured")
	}
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "postgres", DSN: dsn, Schema: schema,
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	tenants, err := databasehost.NewTenantCatalog(host)
	if err != nil {
		t.Fatal(err)
	}
	if err := tenants.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	config, err := initialTenantConfigFromEnvironment("tenant-default", "development")
	if err != nil {
		t.Fatal(err)
	}
	factory := newIdentityFactory()
	if err := ensureInitialTenant(t.Context(), factory, host, migrations, tenants, config); err != nil {
		t.Fatal(err)
	}
	if err := ensureInitialTenant(t.Context(), factory, host, migrations, tenants, config); err != nil {
		t.Fatalf("idempotent bootstrap failed: %v", err)
	}
	known, err := tenants.Contains(t.Context(), config.TenantID)
	if err != nil || !known {
		t.Fatalf("tenant known=%t err=%v", known, err)
	}
	binding, err := factory.OpenWithDatabase(t.Context(), identitysdk.ApplicationRef{
		TenantID: config.TenantID, ApplicationKey: identityApplicationKey,
	}, identityDatabaseHandle(host, migrations, tenants))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = binding.Close(context.Background()) })
	operations, ok := binding.(identitysdk.OperationsPersistenceBinding)
	if !ok {
		t.Fatal("Identity operations persistence unavailable")
	}
	if err := operations.BindOperationsPersistence(); err != nil {
		t.Fatal(err)
	}
	actions, err := servicehttp.ManagementActions()
	if err != nil {
		t.Fatal(err)
	}
	if err := bindManagementPermissionUsages(binding, actions, nil); err != nil {
		t.Fatal(err)
	}
	permissions, err := servicehttp.ManagementPermissionDefinitions(actions)
	if err != nil {
		t.Fatal(err)
	}
	if err := publishPraxisIdentityPermissions(t.Context(), binding, servicehttp.ManagementPermissionSourceOwner(), permissions); err != nil {
		t.Fatal(err)
	}
	if err := publishIdentityAdministratorRole(t.Context(), binding, servicehttp.ManagementPermissionKeys(actions)); err != nil {
		t.Fatal(err)
	}
	handler, err := identityhttp.Mount(binding, nil)
	if err != nil {
		t.Fatalf("mount embedded Identity HTTP adapters: %v", err)
	}
	session, err := binding.Authentication().LoginWithPassword(t.Context(), identitysdk.PasswordLoginRequest{
		TenantID: config.TenantID, ApplicationKey: identityApplicationKey,
		Login: config.AdminLoginID, Password: config.AdminPassword,
	})
	if err != nil {
		t.Fatal(err)
	}
	if session.AccessToken == "" || session.RefreshToken == "" || session.DefaultRole != administratorRoleKey ||
		session.MustChangePassword || !slices.Contains(session.Permissions, "identity.users.list") ||
		!slices.Contains(session.Permissions, servicehttp.ManagementPermissionRevoke) {
		t.Fatalf("session role=%q permissions=%v must_change_password=%t", session.DefaultRole, session.Permissions, session.MustChangePassword)
	}
	t.Run("Invitation progress", func(t *testing.T) {
		humans, err := rolebindings.NewHumanActors(binding.Projection(), identityApplicationKey)
		if err != nil {
			t.Fatal(err)
		}
		middleware, err := identityhttp.NewMiddleware(binding)
		if err != nil {
			t.Fatal(err)
		}
		progress := middleware.Authenticate(middleware.RequirePasswordChanged(identityhttp.InvitationProgress(identityhttp.MemberManagementAlias(handler, nil, humans), humans, rolebindings.InvitationEvidence(host.Database(), host.Renderer()))))
		check := func(expected bool) {
			t.Helper()
			r := httptest.NewRequest("GET", identityhttp.MemberManagementBasePath+"/invitation-progress", nil)
			r.Header.Set("Authorization", "Bearer "+session.AccessToken)
			w := httptest.NewRecorder()
			progress.ServeHTTP(w, r)
			var result map[string]bool
			if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &result) != nil || len(result) != 1 || result["invited"] != expected {
				t.Fatalf("status %d %s", w.Code, w.Body.String())
			}
		}
		check(false)
		for _, item := range []struct {
			tenant, status string
			want           bool
		}{{"another", "sent", false}, {string(config.TenantID), "failed", false}, {string(config.TenantID), "sent", true}} {
			_, err = host.Database().Exec(`INSERT INTO _audit_events(audit_event_id,tenant_id,family,event,object_key,record_id,before_json,after_json,metadata_json,content_bytes,created_at) SELECT $1,$2,'identity_governance','identity_user_invitation_delivery_finished','identity_user',user_id,'{}','{}',$3,2,1 FROM _identity_users WHERE tenant_id=$4 LIMIT 1`, item.tenant+item.status, item.tenant, `{"delivery_status":"`+item.status+`"}`, config.TenantID)
			if err != nil {
				t.Fatal(err)
			}
			check(item.want)
		}
	})
	t.Run("Move", func(t *testing.T) { exerciseMove(t, handler, session.AccessToken) })
	t.Run("SCIM", func(t *testing.T) { exerciseDirectory(t, handler, binding, session.AccessToken) })
	request := httptest.NewRequest(http.MethodGet, identityhttp.RoleManagementBasePath+"/permission-catalog?locale=en-US", nil)
	request.Header.Set("Authorization", "Bearer "+session.AccessToken)
	response := httptest.NewRecorder()
	identityhttp.RoleManagementAlias(handler, nil, nil).ServeHTTP(response, request)
	type catalogEntry struct {
		Key       string `json:"key"`
		GrantMode string `json:"grant_mode"`
		Enabled   bool   `json:"enabled"`
	}
	var catalog []catalogEntry
	if response.Code != http.StatusOK || json.Unmarshal(response.Body.Bytes(), &catalog) != nil {
		t.Fatalf("role permission catalog returned HTTP %d", response.Code)
	}
	if !slices.ContainsFunc(catalog, func(permission catalogEntry) bool {
		return permission.Key == servicehttp.ManagementPermissionRevoke && permission.GrantMode == "direct" && permission.Enabled
	}) {
		t.Fatal("live Praxis Action was missing from the grantable catalog")
	}
	var passwordHash string
	if err := host.Database().QueryRowContext(t.Context(),
		"SELECT password_hash FROM _identity_credentials WHERE subject_id=$1",
		config.AdminUserID,
	).Scan(&passwordHash); err != nil {
		t.Fatal(err)
	}
	if passwordHash == "" || strings.Contains(passwordHash, config.AdminPassword) {
		t.Fatal("initial administrator password was not stored as a one-way hash")
	}
}

func TestDeveloperRepositoryProxyIsOwnerScoped(t *testing.T) {
	catalog := identityAdministratorRoleCatalog(nil)
	found := false
	for _, role := range catalog.Roles {
		for _, permission := range role.Permissions {
			if permission.PermissionKey != "git_repository.proxy" {
				continue
			}
			if role.Key != "praxis_developer" || permission.DataScope != identitysdk.DataScopeOwner || !permission.AuditDenial {
				t.Fatalf("unexpected repository proxy grant on %s: %+v", role.Key, permission)
			}
			found = true
		}
	}
	if !found {
		t.Fatal("developer cannot exchange the Git Broker audience token")
	}
}
