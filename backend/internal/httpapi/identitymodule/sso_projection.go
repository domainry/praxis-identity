package identitymodule

import (
	"encoding/json"
	"net/http"
	"time"
)

type ssoProviderProjection struct {
	Key                    string           `json:"key"`
	Label                  string           `json:"label"`
	Type                   string           `json:"type"`
	Enabled                bool             `json:"enabled"`
	Issuer                 string           `json:"issuer,omitempty"`
	AuthURL                string           `json:"auth_url,omitempty"`
	TokenURL               string           `json:"token_url,omitempty"`
	UserInfoURL            string           `json:"userinfo_url,omitempty"`
	ClientID               string           `json:"client_id,omitempty"`
	RedirectURL            string           `json:"redirect_url,omitempty"`
	Scope                  string           `json:"scope,omitempty"`
	AutoCreateUsers        bool             `json:"auto_create_users"`
	DefaultRoleKey         string           `json:"default_role_key,omitempty"`
	RoleMappings           []ssoRoleMapping `json:"role_mappings"`
	ClientSecretConfigured bool             `json:"client_secret_configured"`
	ConfiguredFrom         string           `json:"configured_from,omitempty"`
	Revision               *int64           `json:"revision"`
	UpdatedAt              string           `json:"updated_at,omitempty"`
}

type ssoProviderOwnerProjection struct {
	ssoProviderProjection
	RoleMappings []struct {
		Claim   string
		Match   string
		RoleKey string
	} `json:"role_mappings"`
}

func (value ssoProviderOwnerProjection) project() (ssoProviderProjection, bool) {
	result := value.ssoProviderProjection
	if !ssoProviderKeyPattern.MatchString(result.Key) || !boundedManagementPlainText(result.Label, 1, 120) ||
		(result.Type != "oidc" && result.Type != "saml" && result.Type != "ldap") || result.Revision == nil || *result.Revision < 0 ||
		len(value.RoleMappings) > 64 {
		return ssoProviderProjection{}, false
	}
	result.RoleMappings = make([]ssoRoleMapping, 0, len(value.RoleMappings))
	for _, mapping := range value.RoleMappings {
		if !boundedManagementPlainText(mapping.Claim, 1, 512) || !boundedManagementPlainText(mapping.Match, 1, 512) ||
			!organizationUnitIdentifier.MatchString(mapping.RoleKey) {
			return ssoProviderProjection{}, false
		}
		result.RoleMappings = append(result.RoleMappings, ssoRoleMapping(mapping))
	}
	return result, true
}

type ssoProviderCheckProjection struct {
	Provider  string               `json:"provider"`
	Status    string               `json:"status"`
	Enabled   bool                 `json:"enabled"`
	Checks    []ssoCheckProjection `json:"checks"`
	NextSteps []string             `json:"next_steps"`
}

type ssoCheckProjection struct {
	Key   string `json:"key"`
	OK    bool   `json:"ok"`
	Label string `json:"label"`
}

func (value ssoProviderCheckProjection) valid() bool {
	if !ssoProviderKeyPattern.MatchString(value.Provider) || !boundedManagementPlainText(value.Status, 1, 128) ||
		value.Checks == nil || len(value.Checks) > 64 || value.NextSteps == nil || len(value.NextSteps) > 64 {
		return false
	}
	for _, check := range value.Checks {
		if !boundedManagementPlainText(check.Key, 1, 128) || !boundedManagementPlainText(check.Label, 1, 256) {
			return false
		}
	}
	for _, step := range value.NextSteps {
		if !boundedManagementPlainText(step, 1, 256) {
			return false
		}
	}
	return true
}

type ssoLoginPolicyProjection struct {
	LocalPasswordEnabled   *bool  `json:"local_password_enabled"`
	RequireMFAWhenEnrolled *bool  `json:"require_mfa_when_enrolled"`
	Revision               *int64 `json:"revision"`
	UpdatedAt              string `json:"updated_at,omitempty"`
}

type ssoDomainProjection struct {
	ID                 string `json:"domain_id"`
	Domain             string `json:"domain"`
	Status             string `json:"status"`
	DNSRecordName      string `json:"dns_record_name"`
	DNSRecordValue     string `json:"dns_record_value"`
	ChallengeExpiresAt string `json:"challenge_expires_at,omitempty"`
	VerifiedAt         string `json:"verified_at,omitempty"`
	VerifiedUntil      string `json:"verified_until,omitempty"`
	Revision           *int64 `json:"revision"`
	UpdatedAt          string `json:"updated_at"`
}

func (value *ssoDomainProjection) normalize() bool {
	if !organizationUnitIdentifier.MatchString(value.ID) || !validSSODomainName(value.Domain) ||
		(value.Status != "pending" && value.Status != "verified" && value.Status != "expired") ||
		!boundedManagementPlainText(value.DNSRecordName, 1, 512) || !boundedManagementPlainText(value.DNSRecordValue, 1, 2048) ||
		value.Revision == nil || *value.Revision < 1 || value.UpdatedAt == "" {
		return false
	}
	for _, field := range []*string{&value.ChallengeExpiresAt, &value.VerifiedAt, &value.VerifiedUntil, &value.UpdatedAt} {
		if *field == "" {
			continue
		}
		instant, err := time.Parse(time.RFC3339Nano, *field)
		if err != nil {
			return false
		}
		// Match the Identity store's millisecond precision on writes, replay, and reads.
		*field = instant.UTC().Truncate(time.Millisecond).Format(time.RFC3339Nano)
	}
	return true
}

func serveProjectedSSOResponse(response http.ResponseWriter, request *http.Request, next http.Handler, kind string) {
	capture := newManagementResponseCapture()
	next.ServeHTTP(capture, request)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_sso_management_response")
		return
	}
	if capture.status < http.StatusOK || capture.status >= http.StatusMultipleChoices {
		if capture.status < http.StatusBadRequest {
			writeManagementError(response, http.StatusBadGateway, "invalid_sso_management_response")
			return
		}
		writeSSOOwnerError(response, capture)
		return
	}
	body := capture.body.Bytes()
	var result any
	switch kind {
	case "providers":
		var owners []ssoProviderOwnerProjection
		if json.Unmarshal(body, &owners) == nil && owners != nil && len(owners) <= 100 {
			providers := make([]ssoProviderProjection, 0, len(owners))
			for _, owner := range owners {
				if owner.Type != "oidc" && owner.Type != "saml" && owner.Type != "ldap" {
					continue
				}
				provider, ok := owner.project()
				if !ok {
					writeManagementError(response, http.StatusBadGateway, "invalid_sso_management_response")
					return
				}
				providers = append(providers, provider)
			}
			result = providers
		}
	case "provider-save":
		var owner struct {
			Provider   ssoProviderOwnerProjection `json:"provider"`
			SetupCheck ssoProviderCheckProjection `json:"setup_check"`
			Effective  bool                       `json:"effective"`
		}
		if json.Unmarshal(body, &owner) == nil && owner.Effective && owner.SetupCheck.valid() {
			if provider, ok := owner.Provider.project(); ok && provider.Key == owner.SetupCheck.Provider {
				result = struct {
					Provider   ssoProviderProjection      `json:"provider"`
					SetupCheck ssoProviderCheckProjection `json:"setup_check"`
					Effective  bool                       `json:"effective"`
				}{provider, owner.SetupCheck, true}
			}
		}
	case "provider-check":
		var check ssoProviderCheckProjection
		if json.Unmarshal(body, &check) == nil && check.valid() {
			result = check
		}
	case "login-policy":
		var policy ssoLoginPolicyProjection
		if json.Unmarshal(body, &policy) == nil && policy.LocalPasswordEnabled != nil &&
			policy.RequireMFAWhenEnrolled != nil && policy.Revision != nil && *policy.Revision >= 0 {
			result = policy
		}
	case "domains":
		if request.Method == http.MethodGet {
			var domains []ssoDomainProjection
			if json.Unmarshal(body, &domains) == nil && domains != nil && len(domains) <= 1000 {
				for index := range domains {
					if !domains[index].normalize() {
						writeManagementError(response, http.StatusBadGateway, "invalid_sso_management_response")
						return
					}
				}
				result = domains
			}
			break
		}
		fallthrough
	case "domain-verify":
		// Identity authoring writes return a resource envelope. Project only the domain.
		var owner struct {
			Resource json.RawMessage `json:"resource"`
		}
		var domain ssoDomainProjection
		if json.Unmarshal(body, &owner) == nil && json.Unmarshal(owner.Resource, &domain) == nil && domain.normalize() {
			result = domain
		}
	}
	if result == nil {
		writeManagementError(response, http.StatusBadGateway, "invalid_sso_management_response")
		return
	}
	copySSOOperationHeaders(response.Header(), capture.header)
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(capture.status)
	_ = json.NewEncoder(response).Encode(result)
}

func copySSOOperationHeaders(destination, source http.Header) {
	if id := source.Get("Operation-ID"); organizationUnitIdentifier.MatchString(id) {
		destination.Set("Operation-ID", id)
	}
	if source.Get("Idempotency-Replayed") == "true" {
		destination.Set("Idempotency-Replayed", "true")
	}
}

func writeSSOOwnerError(response http.ResponseWriter, capture *managementResponseCapture) {
	var failure struct{ Code string }
	if capture.body.Len() > 8<<10 || json.Unmarshal(capture.body.Bytes(), &failure) != nil {
		failure.Code = ""
	}
	switch failure.Code {
	case "auth.token_required", "auth.token_invalid", "auth.permission_denied", "auth.password_change_required",
		"auth.provider_revision_conflict", "auth.provider_unknown", "auth.login_policy_revision_conflict",
		"auth.enterprise_domain_not_found", "auth.enterprise_domain_exists", "auth.enterprise_domain_revision_conflict",
		"auth.enterprise_domain_dns_lookup_failed", "auth.enterprise_domain_dns_record_missing",
		"auth.enterprise_domain_challenge_expired", "backend.idempotency_key_reused":
	default:
		failure.Code = "sso_management_request_failed"
	}
	copySSOOperationHeaders(response.Header(), capture.header)
	writeManagementError(response, capture.status, failure.Code)
}
