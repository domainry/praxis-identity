package identitymonitoring

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	"github.com/domainry/domainry-monitoring-sdk/openmetrics"
	"github.com/domainry/praxis-identity/internal/observability"
	serviceidentity "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const (
	MetricsPath                 = "/metrics"
	audience                    = "praxis-identity"
	snapshotCaller              = "praxis-monitoring"
	metricsCaller               = "praxis-prometheus-scraper"
	maximumServiceTokenLifetime = 5*time.Minute + 30*time.Second
)

var (
	snapshotGrant = serviceidentity.Grant{Resource: "monitoring.snapshot", Action: "read"}
	metricsGrant  = serviceidentity.Grant{Resource: "monitoring.metrics", Action: "read"}
)

type ServicePrincipalVerifier interface {
	VerifyServicePrincipal(string, string, string, serviceidentity.Grant, time.Time) (serviceidentity.PrincipalClaims, error)
}

type Routes struct {
	verifier ServicePrincipalVerifier
	issuer   string
	tenantID string
	host     modulehost.Host
	now      func() time.Time
	mux      *http.ServeMux
}

func NewRoutes(verifier ServicePrincipalVerifier, issuer, tenantID string, provider modulehost.Provider) (*Routes, error) {
	issuer = strings.TrimRight(strings.TrimSpace(issuer), "/")
	tenantID = strings.TrimSpace(tenantID)
	if verifier == nil || issuer == "" || tenantID == "" || provider == nil {
		return nil, errors.New("Identity monitoring routes dependencies are required")
	}
	routes := &Routes{
		verifier: verifier, issuer: issuer, tenantID: tenantID, host: ownerHost{provider: provider},
		now: func() time.Time { return time.Now().UTC() }, mux: http.NewServeMux(),
	}
	routes.mux.HandleFunc("GET "+MetricsPath, routes.authorize(metricsCaller, metricsGrant, routes.metrics))
	routes.mux.HandleFunc("GET "+monitoringsdk.InternalDescriptorPath, routes.authorize(snapshotCaller, snapshotGrant, routes.descriptor))
	routes.mux.HandleFunc("GET "+monitoringsdk.InternalSnapshotPath, routes.authorize(snapshotCaller, snapshotGrant, routes.snapshot))
	return routes, nil
}

func (routes *Routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setSecurityHeaders(response.Header())
	if request == nil || request.URL == nil || request.URL.RawQuery != "" || request.URL.RawPath != "" || request.ContentLength != 0 ||
		request.Body != nil && request.Body != http.NoBody || len(request.TransferEncoding) != 0 ||
		len(request.Header.Values("Content-Type")) != 0 || hasUntrustedContextHeaders(request) {
		writeError(response, http.StatusBadRequest, "monitoring.request_invalid")
		return
	}
	routes.mux.ServeHTTP(response, request)
}

func (routes *Routes) authorize(caller string, grant serviceidentity.Grant, next func(http.ResponseWriter, *http.Request, time.Time)) http.HandlerFunc {
	return func(response http.ResponseWriter, request *http.Request) {
		values := request.Header.Values("Authorization")
		if len(values) != 1 || !strings.HasPrefix(values[0], "Bearer ") || strings.Count(values[0], " ") != 1 || strings.Contains(values[0], ",") {
			response.Header().Set("WWW-Authenticate", "Bearer")
			writeError(response, http.StatusUnauthorized, "monitoring.unauthorized")
			return
		}
		now := routes.now().UTC()
		principal, err := routes.verifier.VerifyServicePrincipal(
			strings.TrimPrefix(values[0], "Bearer "), routes.issuer, audience, grant, now,
		)
		if err != nil || principal.ApplicationKey != caller || principal.Subject != "service:"+caller ||
			principal.Audience != audience || principal.TenantID != routes.tenantID || principal.AuthorizationRevision == "" ||
			principal.Assurance != serviceidentity.WorkloadKeyAssurance || len(principal.Grants) != 1 || principal.Grants[0] != grant ||
			principal.ExpiresAt.After(now.Add(maximumServiceTokenLifetime)) {
			writeError(response, http.StatusForbidden, "monitoring.forbidden")
			return
		}
		next(response, request, now)
	}
}

func (routes *Routes) descriptor(response http.ResponseWriter, request *http.Request, _ time.Time) {
	if !exactAccept(request, "application/json") {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	writeJSON(response, http.StatusOK, monitoringsdk.Descriptor{
		ProtocolVersion: monitoringsdk.ProtocolVersionV2,
		Mode:            monitoringsdk.DeploymentModeSaaS, Capabilities: []string{monitoringsdk.CapabilitySnapshot},
	})
}

func (routes *Routes) snapshot(response http.ResponseWriter, request *http.Request, now time.Time) {
	if !exactAccept(request, "application/json") {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	snapshot, err := modulehost.CollectSnapshotAt(request.Context(), audience, routes.host, now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.snapshot_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, snapshot)
}

func (routes *Routes) metrics(response http.ResponseWriter, request *http.Request, now time.Time) {
	if len(request.Header.Values("Accept")) > 1 {
		writeError(response, http.StatusBadRequest, "monitoring.accept_invalid")
		return
	}
	snapshot, err := modulehost.CollectSnapshotAt(request.Context(), audience, routes.host, now)
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.metrics_unavailable")
		return
	}
	var output bytes.Buffer
	if err := openmetrics.WriteSnapshot(&output, snapshot); err != nil {
		writeError(response, http.StatusServiceUnavailable, "monitoring.metrics_unavailable")
		return
	}
	observability.WriteOTLPMetrics(&output, "praxis-identity")
	response.Header().Set("Content-Type", "application/openmetrics-text; version=1.0.0; charset=utf-8")
	response.WriteHeader(http.StatusOK)
	_, _ = response.Write(output.Bytes())
	_, _ = response.Write([]byte("# EOF\n"))
}

type ownerHost struct {
	provider modulehost.Provider
}

func (host ownerHost) Identity() contract.Identity {
	return contract.Identity{ServiceName: "praxis_identity"}
}

func (host ownerHost) Providers() []modulehost.Provider {
	return []modulehost.Provider{host.provider}
}

func hasUntrustedContextHeaders(request *http.Request) bool {
	for _, name := range []string{
		"Cookie", "Origin", "Referer", "Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto",
		"X-Tenant-ID", "X-Domainry-Tenant-ID", "X-Praxis-Tenant-ID", "X-User-ID", "X-Domainry-User-ID",
		"X-Principal-ID", "X-Authorization-Revision", "DPoP", "Idempotency-Key", "Content-Encoding",
	} {
		if len(request.Header.Values(name)) != 0 {
			return true
		}
	}
	return false
}

func setSecurityHeaders(header http.Header) {
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'")
	header.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Content-Type-Options", "nosniff")
}

func writeError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteError(response, nil, httpresponse.Failure{Status: status, Code: code})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Content-Type", "application/json; charset=utf-8")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func exactAccept(request *http.Request, expected string) bool {
	values := request.Header.Values("Accept")
	return len(values) == 1 && strings.EqualFold(strings.TrimSpace(values[0]), expected)
}
