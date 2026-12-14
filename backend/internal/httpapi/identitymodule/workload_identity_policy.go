package identitymodule

import (
	"net/http"
	"strings"
)

func WorkloadIdentityOnly(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if next == nil || isStaticServiceCredentialSurface(request.URL.Path) {
			writeNotFound(response, request)
			return
		}
		next.ServeHTTP(response, request)
	})
}

func isStaticServiceCredentialSurface(path string) bool {
	if path == "/identity/application-service/token" || path == "/identity/application-service/verify" || path == "/scim/v2" || strings.HasPrefix(path, "/scim/v2/") {
		return true
	}
	segments := strings.Split(strings.Trim(path, "/"), "/")
	return len(segments) >= 4 &&
		segments[0] == "identity" &&
		segments[1] == "service-accounts" &&
		segments[3] == "credentials"
}
