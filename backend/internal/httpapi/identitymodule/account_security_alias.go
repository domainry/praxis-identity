package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
)

const AccountSecurityTOTPPath = "/api/identity-management/v1/account-security/totp"

var (
	accountSecurityStatePattern = regexp.MustCompile(`^[A-Za-z0-9_-]{16,512}$`)
	accountSecurityCodePattern  = regexp.MustCompile(`^[0-9]{6}$`)
	accountSecurityKeyPattern   = regexp.MustCompile(`^[A-Z2-7]{32}$`)
	accountSecurityErrorPattern = regexp.MustCompile(`^[a-z][A-Za-z0-9._:-]{0,127}$`)
)

type accountSecurityTOTPRequest struct {
	Operation       string `json:"operation"`
	CurrentPassword string `json:"current_password,omitempty"`
	State           string `json:"state,omitempty"`
	Code            string `json:"code,omitempty"`
}

type accountSecurityTOTPResponse struct {
	Enabled   bool   `json:"enabled"`
	State     string `json:"state,omitempty"`
	SetupKey  string `json:"setup_key,omitempty"`
	ExpiresAt string `json:"expires_at,omitempty"`
}

func AccountSecurityTOTPAlias(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("Pragma", "no-cache")
		if next == nil || request.URL.Path != AccountSecurityTOTPPath || request.URL.RawPath != "" ||
			request.URL.RawQuery != "" || request.URL.Fragment != "" {
			writeNotFound(response, request)
			return
		}
		if request.Method != http.MethodPost {
			response.Header().Set("Allow", http.MethodPost)
			writeManagementError(response, http.StatusMethodNotAllowed, "account_security_method_not_allowed")
			return
		}
		if request.Header.Get("Cookie") != "" || request.Header.Get("Content-Encoding") != "" || len(request.TransferEncoding) != 0 ||
			hasAccountSecurityIdentitySelector(request.Header) {
			writeManagementError(response, http.StatusBadRequest, "invalid_account_security_request")
			return
		}
		var input accountSecurityTOTPRequest
		if !decodeManagementJSON(response, request, 8<<10, "invalid_account_security_request", &input) || !input.valid() {
			if response.Header().Get("Content-Type") == "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_account_security_request")
			}
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path = "/auth/totp"
		forwardedURL.RawPath = ""
		forwardedURL.RawQuery = ""
		forwardedURL.Fragment = ""
		forwarded.URL = &forwardedURL
		forwarded.RequestURI = forwardedURL.Path

		capture := newAccountSecurityResponseCapture()
		next.ServeHTTP(capture, forwarded)
		writeAccountSecurityResponse(response, capture, input.Operation)
	})
}

func (value accountSecurityTOTPRequest) valid() bool {
	switch value.Operation {
	case "status":
		return value.CurrentPassword == "" && value.State == "" && value.Code == ""
	case "enroll":
		return validAccountSecurityPassword(value.CurrentPassword) && value.State == "" && value.Code == ""
	case "confirm":
		return value.CurrentPassword == "" && accountSecurityStatePattern.MatchString(value.State) && accountSecurityCodePattern.MatchString(value.Code)
	case "disable":
		return validAccountSecurityPassword(value.CurrentPassword) && value.State == "" && accountSecurityCodePattern.MatchString(value.Code)
	default:
		return false
	}
}

func validAccountSecurityPassword(value string) bool {
	return len(value) >= 1 && len(value) <= 4_096 && !strings.ContainsRune(value, '\x00')
}

func hasAccountSecurityIdentitySelector(header http.Header) bool {
	for name := range header {
		switch strings.ToLower(name) {
		case "x-tenant-id", "x-user-id", "x-subject-id", "x-workspace-id":
			return true
		}
	}
	return false
}

type accountSecurityResponseCapture struct {
	header   http.Header
	status   int
	body     bytes.Buffer
	overflow bool
}

func newAccountSecurityResponseCapture() *accountSecurityResponseCapture {
	return &accountSecurityResponseCapture{header: make(http.Header)}
}

func (capture *accountSecurityResponseCapture) Header() http.Header {
	return capture.header
}

func (capture *accountSecurityResponseCapture) WriteHeader(status int) {
	if capture.status == 0 {
		capture.status = status
	}
}

func (capture *accountSecurityResponseCapture) Write(content []byte) (int, error) {
	if capture.status == 0 {
		capture.status = http.StatusOK
	}
	if capture.body.Len()+len(content) > 32<<10 {
		capture.overflow = true
		return 0, errors.New("account security response exceeds limit")
	}
	return capture.body.Write(content)
}

func writeAccountSecurityResponse(response http.ResponseWriter, capture *accountSecurityResponseCapture, operation string) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Pragma", "no-cache")
	response.Header().Set("Content-Type", "application/json")
	if capture == nil || capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "account_security_owner_unavailable")
		return
	}
	status := capture.status
	if status == 0 {
		status = http.StatusOK
	}
	if status != http.StatusOK {
		var failure struct {
			Code string `json:"code"`
		}
		if json.Unmarshal(capture.body.Bytes(), &failure) != nil || !accountSecurityErrorPattern.MatchString(failure.Code) {
			failure.Code = "account_security_request_failed"
		}
		writeManagementError(response, status, failure.Code)
		return
	}
	var result identitysdk.TOTPResult
	decoder := json.NewDecoder(bytes.NewReader(capture.body.Bytes()))
	decoder.DisallowUnknownFields()
	if rejectDuplicateJSONNames(capture.body.Bytes()) != nil || decoder.Decode(&result) != nil ||
		decoder.Decode(&struct{}{}) == nil || !validAccountSecurityResult(operation, result) {
		writeManagementError(response, http.StatusBadGateway, "invalid_account_security_response")
		return
	}
	projected := accountSecurityTOTPResponse{Enabled: result.Enabled}
	if operation == "enroll" {
		projected.State = result.State
		projected.SetupKey = result.SetupKey
		projected.ExpiresAt = result.ExpiresAt
	}
	response.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(response).Encode(projected)
}

func validAccountSecurityResult(operation string, value identitysdk.TOTPResult) bool {
	switch operation {
	case "status":
		return value.State == "" && value.SetupKey == "" && value.OTPAuthURL == "" && value.ExpiresAt == ""
	case "enroll":
		if value.Enabled || !accountSecurityStatePattern.MatchString(value.State) || !accountSecurityKeyPattern.MatchString(value.SetupKey) {
			return false
		}
		expiresAt, err := time.Parse(time.RFC3339, value.ExpiresAt)
		if err != nil || expiresAt.IsZero() {
			return false
		}
		uri, err := url.Parse(value.OTPAuthURL)
		return err == nil && uri.Scheme == "otpauth" && uri.Host == "totp" && uri.Path != "" &&
			uri.Query().Get("secret") == value.SetupKey && uri.Query().Get("digits") == "6" && uri.Query().Get("period") == "30"
	case "confirm":
		return value.Enabled && value.State == "" && value.SetupKey == "" && value.OTPAuthURL == "" && value.ExpiresAt == ""
	case "disable":
		return !value.Enabled && value.State == "" && value.SetupKey == "" && value.OTPAuthURL == "" && value.ExpiresAt == ""
	default:
		return false
	}
}
