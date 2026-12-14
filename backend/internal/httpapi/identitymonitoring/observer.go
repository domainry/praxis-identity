package identitymonitoring

import (
	"net/http"
	"strings"
	"time"

	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
)

type Observer struct {
	next     http.Handler
	recorder *monitoringdomain.Recorder
	now      func() time.Time
}

func Observe(next http.Handler, recorder *monitoringdomain.Recorder) http.Handler {
	return &Observer{next: next, recorder: recorder, now: func() time.Time { return time.Now().UTC() }}
}

func (observer *Observer) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	operation, monitored := monitoringOperation(request)
	if !monitored {
		observer.next.ServeHTTP(response, request)
		return
	}
	status := &statusWriter{ResponseWriter: response, status: http.StatusOK}
	observer.next.ServeHTTP(status, request)
	observer.recorder.Record(operation, status.status, observer.now())
}

func monitoringOperation(request *http.Request) (monitoringdomain.Operation, bool) {
	if request == nil || request.URL == nil {
		return 0, false
	}
	path := request.URL.Path
	if strings.HasPrefix(path, "/api/identity-management/v1/organization-units/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationOrganizationRead, true
		case http.MethodPost, http.MethodPatch:
			return monitoringdomain.OperationOrganizationMutation, true
		}
	}
	if path == "/api/identity-management/v1/members" || strings.HasPrefix(path, "/api/identity-management/v1/members/") {
		if request.Method == http.MethodPost && strings.HasSuffix(path, "/scope-context-impact") {
			return monitoringdomain.OperationMemberRead, true
		}
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationMemberRead, true
		case http.MethodPost, http.MethodPut, http.MethodDelete:
			return monitoringdomain.OperationMemberMutation, true
		}
	}
	if path == "/api/identity-management/v1/roles" || strings.HasPrefix(path, "/api/identity-management/v1/roles/") {
		if request.Method == http.MethodGet || request.Method == http.MethodPost && strings.HasSuffix(path, "/impact-preview") {
			return monitoringdomain.OperationRoleRead, true
		}
		switch request.Method {
		case http.MethodPost, http.MethodPatch, http.MethodPut, http.MethodDelete:
			return monitoringdomain.OperationRoleMutation, true
		}
	}
	if path == "/api/identity-management/v1/service-accounts" || strings.HasPrefix(path, "/api/identity-management/v1/service-accounts/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationServiceAccountRead, true
		case http.MethodPost, http.MethodDelete:
			return monitoringdomain.OperationServiceAccountMutation, true
		}
	}
	if path == "/api/identity-management/v1/service-workload-keys" || strings.HasPrefix(path, "/api/identity-management/v1/service-workload-keys/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationWorkloadIdentityRead, true
		case http.MethodPost:
			return monitoringdomain.OperationWorkloadIdentityMutation, true
		}
	}
	if path == "/api/identity-management/v1/sso" || strings.HasPrefix(path, "/api/identity-management/v1/sso/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationSSOManagementRead, true
		case http.MethodPost, http.MethodPut:
			return monitoringdomain.OperationSSOManagementMutation, true
		}
	}
	if path == "/api/identity-management/v1/access-policy" || strings.HasPrefix(path, "/api/identity-management/v1/access-policy/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationAccessPolicyRead, true
		case http.MethodPost:
			return monitoringdomain.OperationAccessPolicyMutation, true
		}
	}
	if path == "/api/identity-management/v1/trusted-devices" || strings.HasPrefix(path, "/api/identity-management/v1/trusted-devices/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationTrustedDeviceRead, true
		case http.MethodPost:
			return monitoringdomain.OperationTrustedDeviceMutation, true
		}
	}
	if path == "/api/identity-management/v1/resource-delegations" || strings.HasPrefix(path, "/api/identity-management/v1/resource-delegations/") {
		switch request.Method {
		case http.MethodGet:
			return monitoringdomain.OperationResourceDelegationRead, true
		case http.MethodPost:
			return monitoringdomain.OperationResourceDelegationMutation, true
		}
	}
	if path == "/api/identity-management/v1/account-security/totp" && request.Method == http.MethodPost {
		return monitoringdomain.OperationAccountSecurity, true
	}
	if request.Method == http.MethodPost && (path == "/api/identity-management/v1/action-assurance/challenges" || path == "/api/identity-management/v1/action-assurance/challenges/verify") {
		return monitoringdomain.OperationAccountSecurity, true
	}
	if strings.HasPrefix(path, "/api/identity-management/v1/member-security/") {
		switch request.Method {
		case http.MethodGet, http.MethodPost:
			return monitoringdomain.OperationAccountSecurity, true
		}
	}
	if strings.HasPrefix(path, "/auth/providers/") {
		provider, action, ok := strings.Cut(strings.TrimPrefix(path, "/auth/providers/"), "/")
		if ok && provider != "" {
			switch {
			case action == "callback" && (request.Method == http.MethodGet || request.Method == http.MethodPost):
				return monitoringdomain.OperationSSOCallback, true
			case action == "start" && (request.Method == http.MethodGet || request.Method == http.MethodPost),
				(action == "login" || action == "exchange") && request.Method == http.MethodPost:
				return monitoringdomain.OperationSSOAuthentication, true
			case action == "verify" && request.Method == http.MethodPost:
				return monitoringdomain.OperationAuthentication, true
			}
		}
	}
	if request.Method == http.MethodPost && strings.HasPrefix(path, "/identity/browser/providers/") {
		provider, action, ok := strings.Cut(strings.TrimPrefix(path, "/identity/browser/providers/"), "/")
		if ok && provider != "" {
			switch action {
			case "start":
				return monitoringdomain.OperationSSOAuthentication, true
			case "verify":
				return monitoringdomain.OperationAuthentication, true
			}
		}
	}
	if request.Method != http.MethodPost {
		return 0, false
	}
	switch path {
	case "/auth/login", "/identity/browser/login":
		return monitoringdomain.OperationAuthentication, true
	case "/auth/code/exchange", "/identity/auth/code/exchange", "/api/identity/v1/auth/code/exchange",
		"/praxis/public/service-principals/exchange",
		"/praxis/public/runtime-principals/exchange",
		"/praxis/public/runtime-principals/exchange-audience",
		"/praxis/service/resource-delegations/exchange":
		return monitoringdomain.OperationTokenExchange, true
	default:
		return 0, false
	}
}

type statusWriter struct {
	http.ResponseWriter
	status int
	wrote  bool
}

func (writer *statusWriter) WriteHeader(status int) {
	if writer.wrote {
		return
	}
	writer.status = status
	writer.wrote = true
	writer.ResponseWriter.WriteHeader(status)
}

func (writer *statusWriter) Write(value []byte) (int, error) {
	if !writer.wrote {
		writer.WriteHeader(http.StatusOK)
	}
	return writer.ResponseWriter.Write(value)
}

func (writer *statusWriter) Unwrap() http.ResponseWriter {
	return writer.ResponseWriter
}
