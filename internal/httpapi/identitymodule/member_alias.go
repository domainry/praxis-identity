package identitymodule

import (
	"encoding/json"
	"io"
	"net/http"
	"net/mail"
	"net/url"
	"strconv"
	"strings"
)

const MemberManagementBasePath = "/praxis/management/members"

type memberMutation struct {
	UserID      string `json:"user_id"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	AccountType string `json:"account_type"`
	Locale      string `json:"locale,omitempty"`
	OrgID       string `json:"org_id"`
	WorkerNo    string `json:"worker_no,omitempty"`
	WorkerType  string `json:"worker_type"`
	Status      string `json:"status"`
}

func MemberManagementAlias(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" {
			http.NotFound(response, request)
			return
		}
		targetPath, allowedMethod, memberID, kind, found := memberManagementTarget(request.URL.Path)
		if !found {
			http.NotFound(response, request)
			return
		}
		if request.URL.Path == MemberManagementBasePath && request.Method == http.MethodPost {
			targetPath, allowedMethod, kind = "/identity/users", http.MethodPost, "create"
		}
		if request.Method != allowedMethod {
			allow := allowedMethod
			if request.URL.Path == MemberManagementBasePath {
				allow = "GET, POST"
			}
			response.Header().Set("Allow", allow)
			http.Error(response, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
			return
		}
		targetQuery := ""
		switch kind {
		case "search":
			values, err := url.ParseQuery(request.URL.RawQuery)
			if err != nil {
				writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
				return
			}
			var ok bool
			targetQuery, ok = memberSearchQuery(response, values)
			if !ok {
				return
			}
		case "create", "invite":
			if request.URL.RawQuery != "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				return
			}
			var mutation memberMutation
			if !decodeManagementJSON(response, request, 32<<10, "invalid_member_request", &mutation) || !validMemberMutation(mutation) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				}
				return
			}
		default:
			if request.URL.RawQuery != "" || (request.Method == http.MethodPost && !emptyManagementBody(response, request)) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				}
				return
			}
		}
		if memberID != "" && !organizationUnitIdentifier.MatchString(memberID) {
			http.NotFound(response, request)
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path = targetPath
		forwardedURL.RawPath = ""
		forwardedURL.RawQuery = targetQuery
		forwarded.URL = &forwardedURL
		next.ServeHTTP(response, forwarded)
	})
}

func memberManagementTarget(path string) (string, string, string, string, bool) {
	switch path {
	case MemberManagementBasePath:
		return "/identity/users/search", http.MethodGet, "", "search", true
	case MemberManagementBasePath + "/invitations":
		return "/identity/invitations", http.MethodPost, "", "invite", true
	}
	if !strings.HasPrefix(path, MemberManagementBasePath+"/") {
		return "", "", "", "", false
	}
	segments := strings.Split(strings.TrimPrefix(path, MemberManagementBasePath+"/"), "/")
	if len(segments) == 1 && organizationUnitIdentifier.MatchString(segments[0]) {
		return "/identity/users/" + segments[0], http.MethodGet, segments[0], "get", true
	}
	if len(segments) != 2 || !organizationUnitIdentifier.MatchString(segments[0]) {
		return "", "", "", "", false
	}
	base := "/identity/users/" + segments[0] + "/"
	switch segments[1] {
	case "disable-impact":
		return base + "disable-impact", http.MethodGet, segments[0], "disable-impact", true
	case "disable":
		return base + "disable", http.MethodPost, segments[0], "disable", true
	case "enable":
		return base + "enable", http.MethodPost, segments[0], "enable", true
	case "invitation":
		return base + "invitation", http.MethodPost, segments[0], "invitation", true
	default:
		return "", "", "", "", false
	}
}

func memberSearchQuery(response http.ResponseWriter, values url.Values) (string, bool) {
	for key := range values {
		if key != "after" && key != "limit" && key != "search" && key != "status" {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
		if len(values[key]) != 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
	}
	after, search, status := strings.TrimSpace(values.Get("after")), strings.TrimSpace(values.Get("search")), strings.TrimSpace(values.Get("status"))
	if after != "" && !organizationUnitIdentifier.MatchString(after) ||
		search != "" && !boundedManagementPlainText(search, 1, 256) ||
		status != "" && status != "active" && status != "disabled" {
		writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
		return "", false
	}
	limit := 50
	if rawLimit := strings.TrimSpace(values.Get("limit")); rawLimit != "" {
		parsed, err := strconv.Atoi(rawLimit)
		if err != nil || parsed < 1 || parsed > 100 || strconv.Itoa(parsed) != rawLimit {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
		limit = parsed
	}
	filters := map[string]string{"account_type": "human"}
	if status != "" {
		filters["status"] = status
	}
	encodedFilters, err := json.Marshal(filters)
	if err != nil {
		writeManagementError(response, http.StatusInternalServerError, "member_query_unavailable")
		return "", false
	}
	target := url.Values{
		"page_size":     {strconv.Itoa(limit)},
		"search_fields": {"name,email,worker_no"},
		"filters":       {string(encodedFilters)},
		"sort":          {"name:asc,id:asc"},
	}
	if after != "" {
		target.Set("after_id", after)
	}
	if search != "" {
		target.Set("search", search)
	}
	return target.Encode(), true
}

func validMemberMutation(value memberMutation) bool {
	value.Email = strings.TrimSpace(value.Email)
	address, err := mail.ParseAddress(value.Email)
	if err != nil || !strings.EqualFold(address.Address, value.Email) || len(value.Email) > 320 || strings.ContainsAny(value.Email, "\x00\r\n<>") {
		return false
	}
	if !organizationUnitIdentifier.MatchString(value.UserID) || !boundedManagementPlainText(value.Name, 1, 256) ||
		value.AccountType != "human" || !organizationUnitIdentifier.MatchString(value.OrgID) ||
		value.Status != "active" || value.WorkerNo != "" && !boundedManagementPlainText(value.WorkerNo, 1, 128) {
		return false
	}
	switch value.Locale {
	case "", "en-US", "zh-CN", "ja-JP":
	default:
		return false
	}
	switch value.WorkerType {
	case "employee", "contractor", "partner_staff", "temporary":
		return true
	default:
		return false
	}
}

func emptyManagementBody(response http.ResponseWriter, request *http.Request) bool {
	request.Body = http.MaxBytesReader(response, request.Body, 1)
	content, err := io.ReadAll(request.Body)
	if err != nil || len(content) != 0 {
		writeManagementError(response, http.StatusBadRequest, "request_body_must_be_empty")
		return false
	}
	request.Body = http.NoBody
	request.ContentLength = 0
	return true
}
