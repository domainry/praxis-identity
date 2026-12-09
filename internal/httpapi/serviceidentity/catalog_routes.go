package serviceidentity

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const (
	permissionCatalogAudience    = "praxis-identity"
	permissionCatalogBasePath    = "/praxis/service/permission-catalog/v1"
	permissionCatalogMaximumBody = 512 << 10
)

var (
	permissionCatalogReadGrant      = domain.Grant{Resource: "permission_catalog", Action: "read"}
	permissionCatalogReconcileGrant = domain.Grant{Resource: "permission_catalog", Action: "reconcile"}
)

type permissionCatalogPersistence interface {
	identitysdk.PermissionRegistry
	identitysdk.PermissionSnapshotReader
}

type permissionCatalogTokenVerifier interface {
	VerifyServicePrincipal(string, string, string, domain.Grant, time.Time) (domain.PrincipalClaims, error)
}

type PermissionCatalogRoutes struct {
	persistence permissionCatalogPersistence
	verifier    permissionCatalogTokenVerifier
	issuer      string
	tenantID    string
	now         func() time.Time
	slots       chan struct{}
	mux         *http.ServeMux
}

func NewPermissionCatalogRoutes(
	persistence identitysdk.PermissionRegistry,
	verifier permissionCatalogTokenVerifier,
	issuer string,
	tenantID string,
) (http.Handler, error) {
	issuer = strings.TrimRight(strings.TrimSpace(issuer), "/")
	tenantID = strings.TrimSpace(tenantID)
	catalog, ok := persistence.(permissionCatalogPersistence)
	if !ok || catalog == nil || verifier == nil || issuer == "" || tenantID == "" {
		return nil, errors.New("permission catalog routes configuration is invalid")
	}
	routes := &PermissionCatalogRoutes{
		persistence: catalog, verifier: verifier, issuer: issuer, tenantID: tenantID,
		now: func() time.Time { return time.Now().UTC() }, slots: make(chan struct{}, 16), mux: http.NewServeMux(),
	}
	routes.mux.HandleFunc("POST "+permissionCatalogBasePath+"/source-snapshot", routes.sourceSnapshot)
	routes.mux.HandleFunc("PUT "+permissionCatalogBasePath+"/reconcile", routes.reconcile)
	return routes, nil
}

func (routes *PermissionCatalogRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	response.Header().Set("Referrer-Policy", "no-referrer")
	if request.Header.Get("Origin") != "" || request.Header.Get("Cookie") != "" ||
		request.URL.RawQuery != "" || request.URL.RawPath != "" ||
		request.Header.Get("X-Forwarded-For") != "" || request.Header.Get("X-Forwarded-Host") != "" ||
		request.Header.Get("X-Forwarded-Proto") != "" || request.Header.Get("Forwarded") != "" ||
		request.Header.Get("X-Domainry-Tenant-ID") != "" || request.Header.Get("X-Tenant-ID") != "" ||
		request.Header.Get("X-Domainry-Application-Key") != "" {
		writeError(response, http.StatusBadRequest, "invalid_service_request")
		return
	}
	select {
	case routes.slots <- struct{}{}:
		defer func() { <-routes.slots }()
	default:
		writeError(response, http.StatusServiceUnavailable, "permission_catalog_busy")
		return
	}
	routes.mux.ServeHTTP(response, request)
}

func (routes *PermissionCatalogRoutes) sourceSnapshot(response http.ResponseWriter, request *http.Request) {
	principal, ok := routes.authenticate(response, request, permissionCatalogReadGrant)
	if !ok {
		return
	}
	var input identitysdk.PermissionSourceSnapshotRequest
	if !decodePermissionCatalogJSON(response, request, &input) {
		return
	}
	if input.ValidateContract() != nil || input.SourceOwner != "service:"+principal.ApplicationKey {
		writeError(response, http.StatusBadRequest, "permission_catalog_request_invalid")
		return
	}
	result, err := routes.persistence.CurrentSourceSnapshot(request.Context(), input)
	if err != nil || result.ValidateFor(input) != nil {
		writeError(response, http.StatusInternalServerError, "permission_catalog_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, result)
}

func (routes *PermissionCatalogRoutes) reconcile(response http.ResponseWriter, request *http.Request) {
	principal, ok := routes.authenticate(response, request, permissionCatalogReconcileGrant)
	if !ok {
		return
	}
	var input identitysdk.PermissionReconcileRequest
	if !decodePermissionCatalogJSON(response, request, &input) {
		return
	}
	if input.ValidateContract() != nil || input.SourceOwner != "service:"+principal.ApplicationKey {
		writeError(response, http.StatusBadRequest, "permission_catalog_request_invalid")
		return
	}
	result, err := routes.persistence.Reconcile(request.Context(), input)
	if err != nil {
		var identityError *identitysdk.Error
		if errors.As(err, &identityError) && identityError.Class == identitysdk.ErrorClassConflict {
			writeError(response, http.StatusConflict, "permission_catalog_conflict")
			return
		}
		writeError(response, http.StatusInternalServerError, "permission_catalog_unavailable")
		return
	}
	if result.ValidateFor(input) != nil {
		writeError(response, http.StatusInternalServerError, "permission_catalog_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, result)
}

func (routes *PermissionCatalogRoutes) authenticate(
	response http.ResponseWriter,
	request *http.Request,
	grant domain.Grant,
) (domain.PrincipalClaims, bool) {
	values := request.Header.Values("Authorization")
	if len(values) != 1 || !strings.HasPrefix(values[0], "Bearer ") || strings.ContainsAny(values[0], "\t\r\n") {
		response.Header().Set("WWW-Authenticate", "Bearer")
		writeError(response, http.StatusUnauthorized, "service_principal_invalid")
		return domain.PrincipalClaims{}, false
	}
	token := strings.TrimPrefix(values[0], "Bearer ")
	if token == "" || strings.TrimSpace(token) != token || strings.Contains(token, " ") {
		response.Header().Set("WWW-Authenticate", "Bearer")
		writeError(response, http.StatusUnauthorized, "service_principal_invalid")
		return domain.PrincipalClaims{}, false
	}
	principal, err := routes.verifier.VerifyServicePrincipal(
		token, routes.issuer, permissionCatalogAudience, grant, routes.now(),
	)
	if err != nil || principal.TenantID != routes.tenantID ||
		principal.Subject != "service:"+principal.ApplicationKey || len(principal.Grants) != 1 ||
		principal.Grants[0].Normalize() != grant || principal.Assurance != domain.WorkloadKeyAssurance {
		response.Header().Set("WWW-Authenticate", "Bearer")
		writeError(response, http.StatusUnauthorized, "service_principal_invalid")
		return domain.PrincipalClaims{}, false
	}
	return principal, true
}

func decodePermissionCatalogJSON(response http.ResponseWriter, request *http.Request, target any) bool {
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 || request.Header.Get("Content-Encoding") != "" ||
		len(request.TransferEncoding) != 0 || request.ContentLength < 0 || request.ContentLength > permissionCatalogMaximumBody {
		writeError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, permissionCatalogMaximumBody)
	content, err := io.ReadAll(request.Body)
	if err != nil || len(content) == 0 {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	if err := rejectDuplicateJSONNames(content); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	if decoder.Decode(target) != nil || !errors.Is(decoder.Decode(&struct{}{}), io.EOF) {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	return true
}
