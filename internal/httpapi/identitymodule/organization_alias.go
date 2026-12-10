package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"mime"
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
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 {
		writeOrganizationUnitError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	if request.ContentLength > 64<<10 {
		writeOrganizationUnitError(response, http.StatusRequestEntityTooLarge, "request_body_too_large")
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, 64<<10)
	content, err := io.ReadAll(request.Body)
	if err != nil {
		writeOrganizationUnitError(response, http.StatusRequestEntityTooLarge, "request_body_too_large")
		return false
	}
	if len(content) == 0 || rejectOrganizationUnitDuplicateJSONNames(content) != nil {
		writeOrganizationUnitError(response, http.StatusBadRequest, "invalid_organization_unit_request")
		return false
	}
	var mutation organizationUnitMutation
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&mutation) != nil || decoder.Decode(&struct{}{}) != io.EOF || !validOrganizationUnitMutation(mutation, pathID) {
		writeOrganizationUnitError(response, http.StatusBadRequest, "invalid_organization_unit_request")
		return false
	}
	request.Body = io.NopCloser(bytes.NewReader(content))
	request.ContentLength = int64(len(content))
	return true
}

func validOrganizationUnitMutation(value organizationUnitMutation, pathID string) bool {
	if value.ID < 0 || !organizationUnitIdentifier.MatchString(value.OrganizationUnitID) ||
		(pathID != "" && value.OrganizationUnitID != pathID) || !boundedOrganizationUnitText(value.Code, 128) ||
		!boundedOrganizationUnitText(value.Name, 256) || !validOrganizationUnitNodeType(value.NodeType) ||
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

func boundedOrganizationUnitText(value string, maximum int) bool {
	value = strings.TrimSpace(value)
	return value != "" && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}

func validOrganizationUnitNodeType(value string) bool {
	switch value {
	case "company", "division", "department", "team", "region", "store", "warehouse":
		return true
	default:
		return false
	}
}

func rejectOrganizationUnitDuplicateJSONNames(value []byte) error {
	decoder := json.NewDecoder(bytes.NewReader(value))
	var walk func() error
	walk = func() error {
		token, err := decoder.Token()
		if err != nil {
			return err
		}
		delimiter, compound := token.(json.Delim)
		if !compound {
			return nil
		}
		switch delimiter {
		case '{':
			seen := map[string]struct{}{}
			for decoder.More() {
				nameToken, tokenErr := decoder.Token()
				if tokenErr != nil {
					return tokenErr
				}
				name, ok := nameToken.(string)
				if !ok {
					return errors.New("invalid JSON object member")
				}
				if _, duplicate := seen[name]; duplicate {
					return errors.New("duplicate JSON object member")
				}
				seen[name] = struct{}{}
				if err := walk(); err != nil {
					return err
				}
			}
			_, err = decoder.Token()
			return err
		case '[':
			for decoder.More() {
				if err := walk(); err != nil {
					return err
				}
			}
			_, err = decoder.Token()
			return err
		default:
			return errors.New("invalid JSON delimiter")
		}
	}
	if err := walk(); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return errors.New("unexpected trailing JSON value")
	}
	return nil
}

func writeOrganizationUnitError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(map[string]string{"code": code})
}

func allowedOrganizationUnitMethods(suffix string) string {
	if suffix == "" {
		return "GET, POST"
	}
	return "GET, PATCH"
}
