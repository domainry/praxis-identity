package identitymodule

import (
	"net/http"
	"regexp"
	"strings"
)

const OrganizationUnitManagementBasePath = "/praxis/management/organization-units/"

var organizationUnitIdentifier = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`)

type organizationUnitMutation struct {
	ID                 int64    `json:"id"`
	OrganizationUnitID string   `json:"organization_unit_id"`
	Code               string   `json:"code"`
	Name               string   `json:"name"`
	NodeType           string   `json:"node_type"`
	ParentID           *string  `json:"parent_id,omitempty"`
	Path               string   `json:"path"`
	AncestorIDs        []string `json:"ancestor_ids"`
	Depth              int      `json:"depth"`
	SortOrder          int      `json:"sort_order"`
	Status             string   `json:"status,omitempty"`
}

func OrganizationUnitManagementAlias(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" || !strings.HasPrefix(request.URL.Path, OrganizationUnitManagementBasePath) {
			http.NotFound(response, request)
			return
		}
		suffix := strings.TrimPrefix(request.URL.Path, OrganizationUnitManagementBasePath)
		if suffix != "" && !organizationUnitIdentifier.MatchString(suffix) {
			http.NotFound(response, request)
			return
		}
		allowed := request.Method == http.MethodGet ||
			(request.Method == http.MethodPost && suffix == "") ||
			(request.Method == http.MethodPatch && suffix != "")
		if !allowed {
			response.Header().Set("Allow", allowedOrganizationUnitMethods(suffix))
			http.Error(response, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
			return
		}
		if (request.Method == http.MethodPost || request.Method == http.MethodPatch) && !validateOrganizationUnitMutation(response, request, suffix) {
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path = "/identity/organization-units"
		if suffix != "" {
			forwardedURL.Path += "/" + suffix
		}
		forwardedURL.RawPath = ""
		forwarded.URL = &forwardedURL
		next.ServeHTTP(response, forwarded)
	})
}

func validateOrganizationUnitMutation(response http.ResponseWriter, request *http.Request, pathID string) bool {
	var mutation organizationUnitMutation
	if !decodeManagementJSON(response, request, 64<<10, "invalid_organization_unit_request", &mutation) || !validOrganizationUnitMutation(mutation, pathID) {
		if response.Header().Get("Content-Type") == "" {
			writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_request")
		}
		return false
	}
	return true
}

func validOrganizationUnitMutation(value organizationUnitMutation, pathID string) bool {
	if value.ID < 0 || !organizationUnitIdentifier.MatchString(value.OrganizationUnitID) ||
		(pathID != "" && value.OrganizationUnitID != pathID) || !boundedManagementPlainText(value.Code, 1, 128) ||
		!boundedManagementPlainText(value.Name, 1, 256) || !validOrganizationUnitNodeType(value.NodeType) ||
		(value.ParentID != nil && !organizationUnitIdentifier.MatchString(*value.ParentID)) ||
		(value.Path != "" && (len(value.Path) > 2_048 || strings.ContainsAny(value.Path, "\x00\r\n<>"))) ||
		len(value.AncestorIDs) > 64 || value.Depth < 0 || value.Depth > 64 ||
		value.SortOrder < -1_000_000 || value.SortOrder > 1_000_000 ||
		(value.Status != "" && value.Status != "active" && value.Status != "disabled") {
		return false
	}
	for _, ancestorID := range value.AncestorIDs {
		if !organizationUnitIdentifier.MatchString(ancestorID) {
			return false
		}
	}
	return true
}

func validOrganizationUnitNodeType(value string) bool {
	switch value {
	case "company", "division", "department", "team", "region", "store", "warehouse":
		return true
	default:
		return false
	}
}

func allowedOrganizationUnitMethods(suffix string) string {
	if suffix == "" {
		return "GET, POST"
	}
	return "GET, PATCH"
}
