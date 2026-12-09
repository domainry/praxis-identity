package runtimeidentity

import (
	"context"
	"reflect"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type RuntimeTokenVerifier interface {
	Verify(string, string, string, time.Time) (domain.PrincipalClaims, error)
}

type PrincipalStatusCapabilities interface {
	PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error)
}

type IntrospectPrincipalInput struct {
	AccessToken string
	Issuer      string
	Audience    string
	TenantID    string
	Now         time.Time
}

type PrincipalIntrospection struct {
	Active bool
	Claims domain.PrincipalClaims
}

func IntrospectPrincipal(ctx context.Context, capabilities PrincipalStatusCapabilities, authorization ResolveRuntimeAuthorizationCapabilities, verifier RuntimeTokenVerifier, input IntrospectPrincipalInput) (PrincipalIntrospection, error) {
	input.AccessToken = strings.TrimSpace(input.AccessToken)
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Audience = strings.TrimSpace(input.Audience)
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.Now = input.Now.UTC()
	if capabilities == nil || authorization == nil || verifier == nil || input.AccessToken == "" || input.Issuer == "" ||
		!domain.ValidIdentity(input.Audience) || !domain.ValidIdentity(input.TenantID) || input.Now.IsZero() {
		return PrincipalIntrospection{}, domain.ErrInvalid
	}
	claims, err := verifier.Verify(input.AccessToken, input.Issuer, input.Audience, input.Now)
	if err != nil {
		return PrincipalIntrospection{}, err
	}
	if claims.TenantID != input.TenantID {
		return PrincipalIntrospection{}, domain.ErrForbidden
	}
	active, err := capabilities.PrincipalActive(ctx, claims)
	if err != nil {
		return PrincipalIntrospection{}, err
	}
	if !active {
		return PrincipalIntrospection{Active: false, Claims: claims}, nil
	}
	current, err := authorization.ResolveRuntimeAuthorization(ctx, claims.TenantID, claims.UserID, claims.Authorization.Capabilities())
	if err != nil {
		return PrincipalIntrospection{}, err
	}
	if !reflect.DeepEqual(current.Normalize(), claims.Authorization.Normalize()) {
		return PrincipalIntrospection{Active: false, Claims: claims}, nil
	}
	return PrincipalIntrospection{Active: true, Claims: claims}, nil
}
