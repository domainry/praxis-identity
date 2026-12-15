package identitymodule

import (
	"crypto/x509"
	"encoding/pem"
	"net/http"
	"net/netip"
	"net/url"
	"regexp"
	"strings"
)

const SSOManagementBasePath = "/api/identity-management/v1/sso"

var (
	ssoProviderKeyPattern = regexp.MustCompile(`^[a-z][a-z0-9_-]{1,63}$`)
	ssoScopeTokenPattern  = regexp.MustCompile(`^[A-Za-z0-9._:/-]{1,128}$`)
)

type ssoProviderMutation struct {
	ExpectedRevision int64            `json:"expected_revision"`
	Label            string           `json:"label"`
	Type             string           `json:"type"`
	Issuer           string           `json:"issuer"`
	AuthURL          string           `json:"auth_url"`
	TokenURL         string           `json:"token_url,omitempty"`
	UserInfoURL      string           `json:"userinfo_url,omitempty"`
	ClientID         string           `json:"client_id"`
	ClientSecret     string           `json:"client_secret,omitempty"`
	RedirectURL      string           `json:"redirect_url"`
	Scope            string           `json:"scope,omitempty"`
	AutoCreateUsers  *bool            `json:"auto_create_users"`
	DefaultRoleKey   string           `json:"default_role_key,omitempty"`
	RoleMappings     []ssoRoleMapping `json:"role_mappings"`
}

type ssoRoleMapping struct {
	Claim   string `json:"claim"`
	Match   string `json:"match"`
	RoleKey string `json:"role_key"`
}

type ssoLoginPolicyMutation struct {
	LocalPasswordEnabled   bool  `json:"local_password_enabled"`
	RequireMFAWhenEnrolled bool  `json:"require_mfa_when_enrolled"`
	ExpectedRevision       int64 `json:"expected_revision"`
}

type ssoEnterpriseDomainMutation struct {
	Domain string `json:"domain"`
}

type ssoEnterpriseDomainVerification struct {
	ExpectedRevision int64 `json:"expected_revision"`
}

func SSOManagementAlias(next http.Handler, callbackOrigins []string) http.Handler {
	allowedOrigins := ssoCallbackOrigins(callbackOrigins)
	writeOrigins := trustedManagementOrigins(callbackOrigins)
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" || request.URL.RawQuery != "" {
			writeNotFound(response, request)
			return
		}
		targetPath, methods, kind, providerKey, found := ssoManagementTarget(request.URL.Path)
		if !found {
			writeNotFound(response, request)
			return
		}
		if !methodAllowed(request.Method, methods) {
			response.Header().Set("Allow", strings.Join(methods, ", "))
			writeMethodNotAllowed(response, request)
			return
		}
		if request.Method != http.MethodGet && !validateEnterpriseWriteBoundary(response, request, writeOrigins) {
			return
		}
		if !validateSSOManagementRequest(response, request, kind, providerKey, allowedOrigins) {
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path, forwardedURL.RawPath, forwardedURL.RawQuery = targetPath, "", ""
		forwarded.URL = &forwardedURL
		serveProjectedSSOResponse(response, forwarded, next, kind)
	})
}

func ssoManagementTarget(path string) (string, []string, string, string, bool) {
	switch path {
	case SSOManagementBasePath + "/providers":
		return "/identity/auth-providers", []string{http.MethodGet}, "providers", "", true
	case SSOManagementBasePath + "/login-policy":
		return loginPolicyOwnerPath, []string{http.MethodGet, http.MethodPut}, "login-policy", "", true
	case SSOManagementBasePath + "/domains":
		return enterpriseDomainOwnerPath, []string{http.MethodGet, http.MethodPost}, "domains", "", true
	}
	if strings.HasPrefix(path, SSOManagementBasePath+"/providers/") {
		segments := strings.Split(strings.TrimPrefix(path, SSOManagementBasePath+"/providers/"), "/")
		if len(segments) == 1 && ssoProviderKeyPattern.MatchString(segments[0]) {
			return "/auth/providers/" + segments[0] + "/setup", []string{http.MethodPut}, "provider-save", segments[0], true
		}
		if len(segments) == 2 && ssoProviderKeyPattern.MatchString(segments[0]) && segments[1] == "setup-check" {
			return "/auth/providers/" + segments[0] + "/setup-check", []string{http.MethodGet}, "provider-check", segments[0], true
		}
	}
	if strings.HasPrefix(path, SSOManagementBasePath+"/domains/") {
		segments := strings.Split(strings.TrimPrefix(path, SSOManagementBasePath+"/domains/"), "/")
		if len(segments) == 2 && organizationUnitIdentifier.MatchString(segments[0]) && segments[1] == "verify" {
			return enterpriseDomainOwnerPath + "/" + segments[0] + "/verify", []string{http.MethodPost}, "domain-verify", "", true
		}
	}
	return "", nil, "", "", false
}

func validateSSOManagementRequest(response http.ResponseWriter, request *http.Request, kind, providerKey string, allowedOrigins map[string]bool) bool {
	switch {
	case request.Method == http.MethodGet:
		return emptyManagementBody(response, request)
	case kind == "provider-save":
		var value ssoProviderMutation
		if !requireSSOMutationHeader(response, request) || !decodeManagementJSON(response, request, 128<<10, "invalid_sso_provider_request", &value) {
			return false
		}
		if !validSSOProviderMutation(providerKey, value, allowedOrigins) {
			writeManagementError(response, http.StatusBadRequest, "invalid_sso_provider_request")
			return false
		}
		return true
	case kind == "login-policy":
		var value ssoLoginPolicyMutation
		if !requireSSOMutationHeader(response, request) || !decodeManagementJSON(response, request, 8<<10, "invalid_sso_login_policy_request", &value) {
			return false
		}
		if !value.LocalPasswordEnabled {
			writeManagementError(response, http.StatusConflict, "sso_break_glass_required")
			return false
		}
		if value.ExpectedRevision < 0 {
			writeManagementError(response, http.StatusBadRequest, "invalid_sso_login_policy_request")
			return false
		}
		return true
	case kind == "domains":
		var value ssoEnterpriseDomainMutation
		if !requireSSOMutationHeader(response, request) || !decodeManagementJSON(response, request, 4<<10, "invalid_sso_domain_request", &value) {
			return false
		}
		if !validSSOEnterpriseDomain(value.Domain) {
			writeManagementError(response, http.StatusBadRequest, "invalid_sso_domain_request")
			return false
		}
		return true
	case kind == "domain-verify":
		var value ssoEnterpriseDomainVerification
		if !requireSSOMutationHeader(response, request) || !decodeManagementJSON(response, request, 4<<10, "invalid_sso_domain_verification_request", &value) {
			return false
		}
		if value.ExpectedRevision < 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_sso_domain_verification_request")
			return false
		}
		return true
	default:
		writeManagementError(response, http.StatusBadRequest, "invalid_sso_management_request")
		return false
	}
}

func requireSSOMutationHeader(response http.ResponseWriter, request *http.Request) bool {
	if validIdempotencyOnly(request) {
		return true
	}
	writeManagementError(response, http.StatusBadRequest, "idempotency_key_required")
	return false
}

func validSSOProviderMutation(providerKey string, value ssoProviderMutation, allowedOrigins map[string]bool) bool {
	if !ssoProviderKeyPattern.MatchString(providerKey) || value.ExpectedRevision < 0 || !boundedManagementPlainText(value.Label, 1, 120) ||
		(value.Type != "oidc" && value.Type != "saml" && value.Type != "ldap") ||
		!validSSOOpaqueValue(value.ClientID, 1, 512) || !validSSOCallback(providerKey, value.RedirectURL, allowedOrigins) || value.AutoCreateUsers == nil ||
		(value.DefaultRoleKey != "" && !organizationUnitIdentifier.MatchString(value.DefaultRoleKey)) || len(value.RoleMappings) > 64 {
		return false
	}
	if value.Type == "ldap" {
		if !validSSOLDAPEndpoint(value.Issuer) || !validSSOLDAPEndpoint(value.AuthURL) {
			return false
		}
	} else {
		if !validSSOIssuer(value.Issuer) || !validSSOEndpoint(value.AuthURL) {
			return false
		}
	}
	for _, mapping := range value.RoleMappings {
		if !boundedManagementPlainText(mapping.Claim, 1, 512) || !boundedManagementPlainText(mapping.Match, 1, 512) || !organizationUnitIdentifier.MatchString(mapping.RoleKey) {
			return false
		}
	}
	if value.Type == "oidc" {
		return validSSOEndpoint(value.TokenURL) && (value.UserInfoURL == "" || validSSOEndpoint(value.UserInfoURL)) &&
			validSSOSecret(value.ClientSecret, 8<<10) && validSSOScope(value.Scope)
	}
	if value.Type == "ldap" {
		return value.TokenURL == "" && value.UserInfoURL == "" && value.Scope == "" &&
			(value.ClientSecret == "" || validSSOSecret(value.ClientSecret, 8<<10))
	}
	return value.TokenURL == "" && value.UserInfoURL == "" && value.Scope == "" &&
		(value.ClientSecret == "" || validSSOCertificateBundle(value.ClientSecret))
}

func validSSOLDAPEndpoint(value string) bool {
	if value != strings.TrimSpace(value) || len(value) > 2_048 {
		return false
	}
	parsed, err := url.Parse(value)
	return err == nil && (parsed.Scheme == "ldaps" || parsed.Scheme == "ldap") && parsed.Host != "" && parsed.User == nil && parsed.Fragment == "" && validSSOEndpointHost(parsed.Hostname())
}

func validSSOIssuer(value string) bool {
	parsed, ok := parseSSOHTTPSURL(value)
	return ok && parsed.RawQuery == ""
}

func validSSOEndpoint(value string) bool {
	_, ok := parseSSOHTTPSURL(value)
	return ok
}

func parseSSOHTTPSURL(value string) (*url.URL, bool) {
	if value != strings.TrimSpace(value) || len(value) > 2_048 {
		return nil, false
	}
	parsed, err := url.Parse(value)
	return parsed, err == nil && parsed.Scheme == "https" && parsed.Host != "" && parsed.User == nil && parsed.Fragment == "" && validSSOEndpointHost(parsed.Hostname())
}

func validSSOEndpointHost(value string) bool {
	host := strings.ToLower(strings.TrimSuffix(strings.TrimSpace(value), "."))
	if len(host) == 0 || len(host) > 253 || !strings.Contains(host, ".") {
		return false
	}
	if _, err := netip.ParseAddr(host); err == nil {
		return false
	}
	for _, suffix := range []string{".internal", ".local", ".localhost", ".test", ".invalid", ".example", ".home.arpa"} {
		if strings.HasSuffix(host, suffix) {
			return false
		}
	}
	for _, character := range host {
		if (character < 'a' || character > 'z') && (character < '0' || character > '9') && character != '-' && character != '.' {
			return false
		}
	}
	return true
}

func validSSOCallback(providerKey, value string, allowedOrigins map[string]bool) bool {
	// The browser gateway exchanges the IdP result before redirecting to the Console application.
	callbackPath := "/api/auth/providers/" + providerKey + "/callback"
	parsed, err := url.Parse(value)
	if err != nil || parsed.User != nil || parsed.Path != callbackPath {
		return false
	}
	origin := parsed.Scheme + "://" + parsed.Host
	return allowedOrigins[origin] && value == origin+callbackPath
}

func ssoCallbackOrigins(values []string) map[string]bool {
	origins := make(map[string]bool, len(values))
	for _, value := range values {
		parsed, err := url.Parse(strings.TrimRight(strings.TrimSpace(value), "/"))
		if err == nil && parsed.Host != "" && parsed.User == nil && parsed.Path == "" && parsed.RawQuery == "" && parsed.Fragment == "" && (parsed.Scheme == "https" || parsed.Scheme == "http" && (parsed.Hostname() == "localhost" || parsed.Hostname() == "127.0.0.1" || parsed.Hostname() == "::1")) {
			origins[parsed.Scheme+"://"+parsed.Host] = true
		}
	}
	return origins
}

func validSSOOpaqueValue(value string, minimum, maximum int) bool {
	value = strings.TrimSpace(value)
	return len(value) >= minimum && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}

func validSSOSecret(value string, maximum int) bool {
	return value == "" || len(value) <= maximum && !strings.ContainsRune(value, '\x00')
}

func validSSOScope(value string) bool {
	values := strings.Fields(value)
	if len(values) == 0 || len(values) > 32 || strings.Join(values, " ") != value {
		return false
	}
	seen := map[string]bool{}
	for _, scope := range values {
		if !ssoScopeTokenPattern.MatchString(scope) || seen[scope] {
			return false
		}
		seen[scope] = true
	}
	return true
}

func validSSOCertificateBundle(value string) bool {
	if len(value) == 0 || len(value) > 64<<10 {
		return false
	}
	remaining, count := []byte(value), 0
	for len(strings.TrimSpace(string(remaining))) != 0 {
		block, rest := pem.Decode(remaining)
		if block == nil || block.Type != "CERTIFICATE" || len(block.Headers) != 0 {
			return false
		}
		if _, err := x509.ParseCertificate(block.Bytes); err != nil {
			return false
		}
		count++
		if count > 4 {
			return false
		}
		remaining = rest
	}
	return count > 0
}

func validSSOEnterpriseDomain(value string) bool {
	if !validSSODomainName(value) {
		return false
	}
	for _, reserved := range []string{"localhost", "local", "test", "invalid", "example", "home.arpa", "example.com", "example.net", "example.org"} {
		if value == reserved || strings.HasSuffix(value, "."+reserved) {
			return false
		}
	}
	return true
}

func validSSODomainName(value string) bool {
	if value != strings.TrimSpace(value) || value != strings.ToLower(value) || len(value) < 3 || len(value) > 253 ||
		strings.HasSuffix(value, ".") || strings.ContainsAny(value, "\x00\r\n<>/@:*[]") {
		return false
	}
	if _, err := netip.ParseAddr(value); err == nil {
		return false
	}
	labels := strings.Split(value, ".")
	if len(labels) < 2 {
		return false
	}
	for _, label := range labels {
		if len(label) == 0 || len(label) > 63 || label[0] == '-' || label[len(label)-1] == '-' {
			return false
		}
		for _, character := range label {
			if (character < 'a' || character > 'z') && (character < '0' || character > '9') && character != '-' {
				return false
			}
		}
	}
	return true
}
