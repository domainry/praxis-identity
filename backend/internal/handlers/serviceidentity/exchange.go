package serviceidentity

import (
	"context"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type ExchangeCapabilities interface {
	AuthorizeAndConsumeExchange(context.Context, domain.ExchangeAttempt, time.Time) (domain.WorkloadKey, error)
	IssueServicePrincipal(domain.PrincipalClaims) (string, error)
	NewServiceTokenID() (string, error)
	VerifyEd25519Signature(publicKey, payload, signature []byte) bool
}

type ExchangeInput struct {
	Attempt domain.ExchangeAttempt
	Issuer  string
	TTL     time.Duration
	Now     time.Time
}

type ExchangeOutput struct {
	AccessToken           string
	TokenType             string
	ExpiresAt             time.Time
	TenantID              string
	ApplicationKey        string
	Audience              string
	AuthorizationRevision string
	Grants                []domain.Grant
	Assurance             string
}

func Exchange(ctx context.Context, capabilities ExchangeCapabilities, input ExchangeInput) (ExchangeOutput, error) {
	input.Attempt = input.Attempt.Normalize()
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	if capabilities == nil || input.Issuer == "" || input.Attempt.Validate(input.Now) != nil {
		return ExchangeOutput{}, domain.ErrInvalid
	}
	if input.TTL <= 0 || input.TTL > domain.MaxServiceTokenTTL {
		return ExchangeOutput{}, domain.ErrInvalid
	}
	workload, err := capabilities.AuthorizeAndConsumeExchange(ctx, input.Attempt, input.Now)
	if err != nil {
		return ExchangeOutput{}, err
	}
	workload = workload.Normalize()
	if workload.Validate(input.Now) != nil || input.Attempt.Verify(workload, input.Now, capabilities.VerifyEd25519Signature) != nil {
		return ExchangeOutput{}, domain.ErrForbidden
	}
	expiresAt := input.Now.Add(input.TTL)
	signedWindowExpiresAt := input.Attempt.IssuedAt.Add(input.TTL)
	if signedWindowExpiresAt.Before(expiresAt) {
		expiresAt = signedWindowExpiresAt
	}
	if !workload.ExpiresAt.IsZero() && workload.ExpiresAt.Before(expiresAt) {
		expiresAt = workload.ExpiresAt
	}
	if !expiresAt.After(input.Now) {
		return ExchangeOutput{}, domain.ErrForbidden
	}
	tokenID, err := capabilities.NewServiceTokenID()
	if err != nil {
		return ExchangeOutput{}, err
	}
	claims := domain.PrincipalClaims{
		Issuer: input.Issuer, Subject: "service:" + workload.ApplicationKey,
		Audience: input.Attempt.Audience, TokenID: tokenID, TenantID: workload.TenantID,
		ApplicationKey: workload.ApplicationKey, KeyID: workload.KeyID,
		AuthorizationRevision: workload.AuthorizationRevision, Grants: input.Attempt.Grants,
		Assurance: domain.WorkloadKeyAssurance, IssuedAt: input.Now, ExpiresAt: expiresAt,
	}.Normalize()
	if claims.Validate(input.Now) != nil {
		return ExchangeOutput{}, domain.ErrInvalid
	}
	accessToken, err := capabilities.IssueServicePrincipal(claims)
	if err != nil {
		return ExchangeOutput{}, err
	}
	return ExchangeOutput{
		AccessToken: accessToken, TokenType: "Bearer", ExpiresAt: claims.ExpiresAt,
		TenantID: claims.TenantID, ApplicationKey: claims.ApplicationKey, Audience: claims.Audience,
		AuthorizationRevision: claims.AuthorizationRevision, Grants: claims.Grants, Assurance: claims.Assurance,
	}, nil
}
