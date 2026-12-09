package serviceidentity

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type AuthorizeExchangeCapabilities interface {
	AuthorizeAndConsumeExchange(context.Context, domain.ExchangeAttempt, time.Time) (domain.WorkloadKey, error)
}

type TokenIssuer interface {
	IssueServicePrincipal(domain.PrincipalClaims) (string, error)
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

func Exchange(ctx context.Context, authorization AuthorizeExchangeCapabilities, issuer TokenIssuer, input ExchangeInput) (ExchangeOutput, error) {
	input.Attempt = input.Attempt.Normalize()
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	if authorization == nil || issuer == nil || input.Issuer == "" || input.TTL <= 0 || input.TTL > domain.MaxServiceTokenTTL || input.Attempt.Validate(input.Now) != nil {
		return ExchangeOutput{}, domain.ErrInvalid
	}
	workload, err := authorization.AuthorizeAndConsumeExchange(ctx, input.Attempt, input.Now)
	if err != nil {
		return ExchangeOutput{}, err
	}
	workload = workload.Normalize()
	if workload.Validate(input.Now) != nil || input.Attempt.Verify(workload, input.Now) != nil {
		return ExchangeOutput{}, domain.ErrForbidden
	}
	expiresAt := input.Now.Add(input.TTL)
	if !workload.ExpiresAt.IsZero() && workload.ExpiresAt.Before(expiresAt) {
		expiresAt = workload.ExpiresAt
	}
	if !expiresAt.After(input.Now) {
		return ExchangeOutput{}, domain.ErrForbidden
	}
	tokenID, err := randomIdentifier(16)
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
	accessToken, err := issuer.IssueServicePrincipal(claims)
	if err != nil {
		return ExchangeOutput{}, err
	}
	return ExchangeOutput{
		AccessToken: accessToken, TokenType: "Bearer", ExpiresAt: claims.ExpiresAt,
		TenantID: claims.TenantID, ApplicationKey: claims.ApplicationKey, Audience: claims.Audience,
		AuthorizationRevision: claims.AuthorizationRevision, Grants: claims.Grants, Assurance: claims.Assurance,
	}, nil
}

func randomIdentifier(size int) (string, error) {
	value := make([]byte, size)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return "sat_" + base64.RawURLEncoding.EncodeToString(value), nil
}
