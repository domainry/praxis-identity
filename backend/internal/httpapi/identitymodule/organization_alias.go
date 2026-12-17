package identitymodule

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strconv"
	"strings"
)

const OrganizationUnitManagementBasePath = "/api/identity-management/v1/organization-units/"

var organizationUnitIdentifier = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`)
var organizationUnitCreateIdentifier = regexp.MustCompile(`^orgunit_[a-f0-9]{32}$`)
var organizationUnitResourceHash = regexp.MustCompile(`^[a-f0-9]{64}$`)
var organizationUnitAfterID = regexp.MustCompile(`^[1-9][0-9]{0,18}$`)

type organizationUnitCreateRequest struct {
	OrganizationUnitID string  `json:"organization_unit_id"`
	Code               string  `json:"code"`
	Name               string  `json:"name"`
	NodeType           string  `json:"node_type"`
	ParentID           *string `json:"parent_id,omitempty"`
	SortOrder          int     `json:"sort_order"`
}

type organizationUnitUpdateRequest struct {
	Code      string  `json:"code"`
	Name      string  `json:"name"`
	NodeType  string  `json:"node_type"`
	ParentID  *string `json:"parent_id,omitempty"`
	SortOrder int     `json:"sort_order"`
	Status    string  `json:"status"`
}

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

func OrganizationUnitManagementAlias(next http.Handler, allowedOrigins ...string) http.Handler {
	origins := trustedManagementOrigins(allowedOrigins)
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" || !strings.HasPrefix(request.URL.Path, OrganizationUnitManagementBasePath) {
			writeNotFound(response, request)
			return
		}
		suffix := strings.TrimPrefix(request.URL.Path, OrganizationUnitManagementBasePath)
		if suffix != "" && !organizationUnitIdentifier.MatchString(suffix) {
			writeNotFound(response, request)
			return
		}
		allowed := request.Method == http.MethodGet ||
			(request.Method == http.MethodPost && suffix == "") ||
			(request.Method == http.MethodPatch && suffix != "")
		if !allowed {
			response.Header().Set("Allow", allowedOrganizationUnitMethods(suffix))
			writeMethodNotAllowed(response, request)
			return
		}
		if request.Method == http.MethodGet && suffix == "" {
			if !validateOrganizationUnitListQuery(response, request) {
				return
			}
		} else if request.URL.RawQuery != "" {
			writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_request")
			return
		}
		if request.Method == http.MethodPost || request.Method == http.MethodPatch {
			if !validateOrganizationUnitWriteBoundary(response, request, origins, request.Method == http.MethodPost) ||
				!rewriteOrganizationUnitMutation(response, request, suffix) {
				return
			}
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

func validateOrganizationUnitListQuery(response http.ResponseWriter, request *http.Request) bool {
	if request.URL.RawQuery == "" {
		return true
	}
	if len(request.URL.RawQuery) > 2_048 {
		writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
		return false
	}
	values, err := url.ParseQuery(request.URL.RawQuery)
	if err != nil {
		writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
		return false
	}
	for key, entries := range values {
		if len(entries) != 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
			return false
		}
		value := entries[0]
		switch key {
		case "after_id":
			if !organizationUnitAfterID.MatchString(value) {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
				return false
			}
		case "page_size":
			pageSize, parseErr := strconv.Atoi(value)
			if parseErr != nil || pageSize < 1 || pageSize > 200 {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
				return false
			}
		case "search":
			if value != strings.TrimSpace(value) || !boundedManagementPlainText(value, 1, 256) {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
				return false
			}
		case "filters":
			if !validOrganizationUnitFilters(value) {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
				return false
			}
		default:
			writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_query")
			return false
		}
	}
	return true
}

func validOrganizationUnitFilters(value string) bool {
	if len(value) == 0 || len(value) > 128 || rejectDuplicateJSONNames([]byte(value)) != nil {
		return false
	}
	var filters struct {
		Status string `json:"status"`
	}
	decoder := json.NewDecoder(strings.NewReader(value))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&filters) != nil || decoder.Decode(&struct{}{}) != io.EOF {
		return false
	}
	return filters.Status == "active" || filters.Status == "disabled"
}

func validateOrganizationUnitWriteBoundary(response http.ResponseWriter, request *http.Request, allowedOrigins map[string]struct{}, create bool) bool {
	origin, ok := singleOrganizationUnitHeader(request, "Origin")
	canonicalOrigin, canonical := canonicalManagementOrigin(origin)
	if !ok || !canonical {
		writeManagementError(response, http.StatusForbidden, "organization_unit_origin_required")
		return false
	}
	if _, trusted := allowedOrigins[canonicalOrigin]; !trusted {
		writeManagementError(response, http.StatusForbidden, "organization_unit_origin_forbidden")
		return false
	}
	for _, name := range []string{"Cookie", "X-Tenant-ID", "X-User-ID", "X-Principal-ID", "X-Organization-ID", "X-Authorization-Revision"} {
		if len(request.Header.Values(name)) != 0 {
			writeManagementError(response, http.StatusBadRequest, "organization_unit_ambient_identity_forbidden")
			return false
		}
	}
	if len(request.Header.Values("Content-Type")) != 1 {
		writeManagementError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	builderTaskID, builderTaskOK := singleOrganizationUnitHeader(request, "Builder-Task-ID")
	idempotencyKey, idempotencyOK := singleOrganizationUnitHeader(request, "Idempotency-Key")
	expectedHash, expectedHashOK := singleOrganizationUnitHeader(request, "Expected-Schema-Hash")
	if !builderTaskOK || !idempotencyOK || !expectedHashOK ||
		!organizationUnitIdentifier.MatchString(builderTaskID) || !organizationUnitIdentifier.MatchString(idempotencyKey) ||
		create && expectedHash != "empty" || !create && !organizationUnitResourceHash.MatchString(expectedHash) {
		writeManagementError(response, http.StatusBadRequest, "organization_unit_write_contract_required")
		return false
	}
	return true
}

func rewriteOrganizationUnitMutation(response http.ResponseWriter, request *http.Request, pathID string) bool {
	mutation := organizationUnitMutation{ID: 0, Path: "", AncestorIDs: []string{}, Depth: 0}
	if request.Method == http.MethodPost {
		var value organizationUnitCreateRequest
		if !decodeManagementJSON(response, request, 16<<10, "invalid_organization_unit_request", &value) ||
			!organizationUnitCreateIdentifier.MatchString(value.OrganizationUnitID) ||
			!validOrganizationUnitFields(value.Code, value.Name, value.NodeType, value.ParentID, value.SortOrder) {
			if response.Header().Get("Content-Type") == "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_request")
			}
			return false
		}
		if !organizationUnitCodePattern.MatchString(value.Code) {
			writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_code")
			return false
		}
		mutation.OrganizationUnitID = value.OrganizationUnitID
		mutation.Code = value.Code
		mutation.Name = value.Name
		mutation.NodeType = value.NodeType
		mutation.ParentID = value.ParentID
		mutation.SortOrder = value.SortOrder
		mutation.Status = "active"
	} else {
		var value organizationUnitUpdateRequest
		if !decodeManagementJSON(response, request, 16<<10, "invalid_organization_unit_request", &value) ||
			!organizationUnitIdentifier.MatchString(pathID) ||
			!validOrganizationUnitFields(value.Code, value.Name, value.NodeType, value.ParentID, value.SortOrder) ||
			(value.Status != "active" && value.Status != "disabled") {
			if response.Header().Get("Content-Type") == "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_organization_unit_request")
			}
			return false
		}
		mutation.OrganizationUnitID = pathID
		mutation.Code = value.Code
		mutation.Name = value.Name
		mutation.NodeType = value.NodeType
		mutation.ParentID = value.ParentID
		mutation.SortOrder = value.SortOrder
		mutation.Status = value.Status
	}
	payload, err := json.Marshal(mutation)
	if err != nil {
		writeManagementError(response, http.StatusInternalServerError, "organization_unit_request_unavailable")
		return false
	}
	request.Body = io.NopCloser(bytes.NewReader(payload))
	request.ContentLength = int64(len(payload))
	request.TransferEncoding = nil
	return true
}

// organizationUnitCodePattern is enforced for newly created units; updates keep legacy codes editable.
var organizationUnitCodePattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$`)

func validOrganizationUnitFields(code, name, nodeType string, parentID *string, sortOrder int) bool {
	return boundedManagementPlainText(code, 1, 128) &&
		boundedManagementPlainText(name, 1, 256) && validOrganizationUnitNodeType(nodeType) &&
		(parentID == nil || organizationUnitIdentifier.MatchString(*parentID)) &&
		sortOrder >= -1_000_000 && sortOrder <= 1_000_000
}

func singleOrganizationUnitHeader(request *http.Request, name string) (string, bool) {
	values := request.Header.Values(name)
	if len(values) != 1 {
		return "", false
	}
	value := strings.TrimSpace(values[0])
	return value, value != ""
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
