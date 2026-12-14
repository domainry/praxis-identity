package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"net/url"
	"strings"

	"github.com/domainry/domainry-foundation/httpresponse"
)

func decodeManagementJSON(response http.ResponseWriter, request *http.Request, maximum int64, code string, target any) bool {
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 {
		writeManagementError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	if request.ContentLength > maximum {
		writeManagementError(response, http.StatusRequestEntityTooLarge, "request_body_too_large")
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, maximum)
	content, err := io.ReadAll(request.Body)
	if err != nil {
		writeManagementError(response, http.StatusRequestEntityTooLarge, "request_body_too_large")
		return false
	}
	if len(content) == 0 || rejectDuplicateJSONNames(content) != nil {
		writeManagementError(response, http.StatusBadRequest, code)
		return false
	}
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	if decoder.Decode(target) != nil || decoder.Decode(&struct{}{}) != io.EOF {
		writeManagementError(response, http.StatusBadRequest, code)
		return false
	}
	request.Body = io.NopCloser(bytes.NewReader(content))
	request.ContentLength = int64(len(content))
	return true
}

type managementResponseCapture struct {
	header      http.Header
	status      int
	wroteHeader bool
	body        bytes.Buffer
	overflow    bool
}

func newManagementResponseCapture() *managementResponseCapture {
	return &managementResponseCapture{header: make(http.Header), status: http.StatusOK}
}

func (capture *managementResponseCapture) Header() http.Header { return capture.header }

func (capture *managementResponseCapture) WriteHeader(status int) {
	if capture.wroteHeader {
		return
	}
	capture.status = status
	capture.wroteHeader = true
}

func (capture *managementResponseCapture) Write(value []byte) (int, error) {
	if !capture.wroteHeader {
		capture.WriteHeader(http.StatusOK)
	}
	if capture.overflow || len(value) > (2<<20)-capture.body.Len() {
		capture.overflow = true
		return len(value), nil
	}
	return capture.body.Write(value)
}

func rejectDuplicateJSONNames(value []byte) error {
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

func boundedManagementPlainText(value string, minimum, maximum int) bool {
	value = strings.TrimSpace(value)
	return len(value) >= minimum && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}

func trustedManagementOrigins(values []string) map[string]struct{} {
	result := make(map[string]struct{}, len(values))
	for _, value := range values {
		if origin, ok := canonicalManagementOrigin(strings.TrimSpace(value)); ok {
			result[origin] = struct{}{}
		}
	}
	return result
}

func validateEnterpriseWriteBoundary(response http.ResponseWriter, request *http.Request, origins map[string]struct{}) bool {
	origin, single := singleOrganizationUnitHeader(request, "Origin")
	canonical, valid := canonicalManagementOrigin(origin)
	if _, trusted := origins[canonical]; !single || !valid || !trusted {
		writeManagementError(response, http.StatusForbidden, "management_origin_forbidden")
		return false
	}
	for _, name := range []string{"Cookie", "X-Tenant-ID", "X-User-ID", "X-Principal-ID", "X-Organization-ID", "X-Authorization-Revision"} {
		if len(request.Header.Values(name)) != 0 {
			writeManagementError(response, http.StatusBadRequest, "management_ambient_identity_forbidden")
			return false
		}
	}
	if len(request.Header.Values("Content-Type")) != 1 {
		writeManagementError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	return true
}

func canonicalManagementOrigin(value string) (string, bool) {
	parsed, err := url.Parse(value)
	if err != nil || parsed.User != nil || parsed.Host == "" || parsed.Path != "" || parsed.RawPath != "" ||
		parsed.RawQuery != "" || parsed.Fragment != "" || parsed.Opaque != "" {
		return "", false
	}
	scheme := strings.ToLower(parsed.Scheme)
	host := strings.ToLower(parsed.Host)
	if scheme != "https" && !(scheme == "http" && managementLoopbackHost(parsed.Hostname())) {
		return "", false
	}
	return scheme + "://" + host, true
}

func managementLoopbackHost(value string) bool {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "localhost", "127.0.0.1", "::1":
		return true
	default:
		return false
	}
}

func writeManagementError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteJSON(response, status, struct {
		Code string `json:"code"`
	}{Code: code})
}

func writeNotFound(response http.ResponseWriter, request *http.Request) {
	httpresponse.WriteError(response, request, httpresponse.Failure{
		Status: http.StatusNotFound,
		Code:   "identity.not_found",
	})
}

func writeMethodNotAllowed(response http.ResponseWriter, request *http.Request) {
	httpresponse.WriteError(response, request, httpresponse.Failure{
		Status: http.StatusMethodNotAllowed,
		Code:   "identity.method_not_allowed",
	})
}
