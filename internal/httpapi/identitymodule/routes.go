package identitymodule

import (
	"errors"
	"fmt"
	"net/http"
	"strings"

	actioncontract "github.com/domainry/domainry-foundation/action"
	"github.com/domainry/domainry-foundation/modulehttp"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityprincipal "github.com/domainry/domainry-identity-sdk/authorization/principal"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
)

func Mount(binding identitysdk.Binding, fallback http.Handler) (http.Handler, error) {
	if binding == nil {
		return nil, errors.New("Identity binding is required")
	}
	provider, ok := binding.(modulehttp.Provider)
	if !ok {
		return nil, errors.New("Identity module returned no HTTP adapters")
	}
	middleware, err := NewMiddleware(binding)
	if err != nil {
		return nil, err
	}
	if fallback == nil {
		fallback = http.NotFoundHandler()
	}
	mux := http.NewServeMux()
	seen := map[string]string{}
	for _, adapter := range provider.HTTPAdapters() {
		if err := modulehttp.ValidateAdapter(adapter); err != nil {
			return nil, err
		}
		owner := strings.TrimSpace(adapter.Owner()) + "/" + strings.TrimSpace(adapter.Name())
		for _, route := range adapter.Routes() {
			pattern := route.Pattern()
			if previous, duplicate := seen[pattern]; duplicate {
				return nil, fmt.Errorf("Identity route %q is owned by both %q and %q", pattern, previous, owner)
			}
			handler, err := guard(route, adapter.Handler(), middleware)
			if err != nil {
				return nil, fmt.Errorf("guard Identity route %q: %w", pattern, err)
			}
			seen[pattern] = owner
			mux.Handle(pattern, handler)
		}
	}
	mux.Handle("/", fallback)
	return mux, nil
}

func NewMiddleware(binding identitysdk.Binding, options ...identityhttpmiddleware.Option) (*identityhttpmiddleware.Middleware, error) {
	if binding == nil {
		return nil, errors.New("Identity binding is required")
	}
	resolver, err := identityprincipal.NewAuthenticator(binding, identityprincipal.Options{})
	if err != nil {
		return nil, fmt.Errorf("construct Identity principal resolver: %w", err)
	}
	base := []identityhttpmiddleware.Option{
		identityhttpmiddleware.WithAuthorization(binding.Authorization()),
		identityhttpmiddleware.WithBindingCredential(binding),
	}
	base = append(base, options...)
	middleware, err := identityhttpmiddleware.New(resolver, base...)
	if err != nil {
		return nil, fmt.Errorf("construct Identity HTTP middleware: %w", err)
	}
	return middleware, nil
}

func guard(route modulehttp.Route, next http.Handler, middleware *identityhttpmiddleware.Middleware) (http.Handler, error) {
	if next == nil || middleware == nil {
		return nil, errors.New("Identity route guard is incomplete")
	}
	governed := requireRouteGovernance(route, next)
	switch route.Action.Authorization.Strategy {
	case actioncontract.AuthorizationAnonymous:
		return governed, nil
	case actioncontract.AuthorizationAuthenticated:
		if route.Action.Permission != nil && strings.TrimSpace(route.Action.Authorization.PolicyKey) == "" {
			return middleware.Authenticate(middleware.RequirePermission(route.Action.Permission.Key, governed)), nil
		}
		return middleware.Authenticate(middleware.RequireAuthenticated(governed)), nil
	case actioncontract.AuthorizationSigned:
		if len(route.Action.Authorization.Audiences) != 0 {
			return nil, errors.New("host-verified signed Identity audiences are not configured")
		}
		return governed, nil
	default:
		return nil, fmt.Errorf("unsupported Identity authorization strategy %q", route.Action.Authorization.Strategy)
	}
}

func requireRouteGovernance(route modulehttp.Route, next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if route.Action.IdempotencyDecision == "caller_key_required" && strings.TrimSpace(request.Header.Get("Idempotency-Key")) == "" {
			writeError(response, http.StatusBadRequest, "backend.idempotency.key_required")
			return
		}
		for _, policy := range route.Action.ApprovalPolicies {
			switch policy {
			case actioncontract.ApprovalConfirmation:
				if strings.TrimSpace(request.Header.Get("X-Operation-Reason")) == "" || strings.TrimSpace(request.Header.Get("X-Operation-Confirmation")) != "confirmed" {
					writeError(response, http.StatusBadRequest, "operations.confirmation_required")
					return
				}
			case actioncontract.ApprovalBreakGlass:
				if strings.TrimSpace(request.Header.Get("X-Operation-Reason")) == "" || strings.TrimSpace(request.Header.Get("X-Operation-Confirmation")) != "break-glass" {
					writeError(response, http.StatusBadRequest, "operations.break_glass_confirmation_required")
					return
				}
			}
		}
		next.ServeHTTP(response, request)
	})
}

func writeError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_, _ = response.Write([]byte(`{"code":"` + code + `"}`))
}
