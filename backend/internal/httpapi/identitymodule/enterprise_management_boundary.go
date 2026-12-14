package identitymodule

import "net/http"

const (
	loginPolicyOwnerPath          = "/identity/login-policy"
	enterpriseDomainOwnerPath     = "/identity/enterprise-domains"
	accessGovernanceReportPath    = "/identity/access/report"
	accessReviewOwnerPath         = "/identity/access-reviews"
	accessReviewDecisionOwnerPath = "/identity/access-review-items/"
)

// HideDirectEnterpriseManagementRoutes leaves the embedded handlers available
// to the in-process Praxis adapters, where the product policies run.
func HideDirectEnterpriseManagementRoutes(public *http.ServeMux) {
	for _, pattern := range []string{
		"GET /identity/auth-providers",
		"GET /auth/providers/{provider}/setup-check",
		"GET " + loginPolicyOwnerPath,
		"PUT " + loginPolicyOwnerPath,
		"GET " + enterpriseDomainOwnerPath,
		"POST " + enterpriseDomainOwnerPath,
		"POST " + enterpriseDomainOwnerPath + "/{domainID}/verify",
		"PUT /auth/providers/{provider}/setup",
		"GET " + accessGovernanceReportPath,
		"GET " + accessReviewOwnerPath,
		"POST " + accessReviewOwnerPath,
		"POST " + accessReviewDecisionOwnerPath + "{itemID}/decision",
		"GET /identity/users/{userID}/security",
		"DELETE /identity/users/{userID}/mfa/{factorID}",
		"POST /identity/users/{userID}/role-assignments",
		"DELETE /identity/users/{userID}/role-assignments/{roleID}",
		"POST /identity/users/{userID}/scope-context-impact",
		"PUT /identity/users/{userID}/scope-context",
		"POST /identity/roles",
		"PATCH /identity/roles/{roleID}",
		"DELETE /identity/roles/{roleID}",
		"POST /identity/roles/{roleID}/impact-preview",
		"PUT /identity/roles/{roleID}/permissions",
		"PUT /identity/roles/{roleID}/field-permissions",
		"GET /identity/roles/{roleID}/permissions",
		"GET /identity/roles/{roleID}/field-permissions",
		"GET /identity/roles/{roleID}/versions",
	} {
		public.Handle(pattern, http.NotFoundHandler())
	}
}
