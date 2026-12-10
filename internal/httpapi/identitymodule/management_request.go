package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"strings"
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

func writeManagementError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(map[string]string{"code": code})
}
