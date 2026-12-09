package runtimeidentity

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"slices"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type CreateBootstrapCapabilities interface {
	CreateBootstrap(context.Context, domain.Bootstrap) (domain.Bootstrap, error)
}

type ResolveRuntimeAuthorizationCapabilities interface {
	ResolveRuntimeAuthorization(context.Context, string, string, []string) (domain.AuthorizationSnapshot, error)
}

type IssueBootstrapInput struct {
	Spec                  domain.BootstrapSpec
	RequestedCapabilities []string
	CreatedBy             string
	Now                   time.Time
}

type BootstrapCredential struct {
	BootstrapID string
	Secret      string
	ExpiresAt   time.Time
}

func IssueBootstrap(ctx context.Context, authorization ResolveRuntimeAuthorizationCapabilities, persistence CreateBootstrapCapabilities, input IssueBootstrapInput) (BootstrapCredential, error) {
	input.Spec = input.Spec.Normalize()
	input.RequestedCapabilities = normalizeRequestedCapabilities(input.RequestedCapabilities)
	input.CreatedBy = strings.TrimSpace(input.CreatedBy)
	input.Now = input.Now.UTC()
	if authorization == nil || persistence == nil || !validRequestedCapabilities(input.RequestedCapabilities) ||
		!domain.ValidIdentity(input.CreatedBy) || input.Now.IsZero() {
		return BootstrapCredential{}, domain.ErrInvalid
	}
	snapshot, err := authorization.ResolveRuntimeAuthorization(ctx, input.Spec.TenantID, input.Spec.UserID, input.RequestedCapabilities)
	if err != nil {
		return BootstrapCredential{}, err
	}
	input.Spec.Authorization = snapshot.Normalize()
	if input.Spec.Validate(input.Now) != nil {
		return BootstrapCredential{}, domain.ErrInvalid
	}
	bootstrapID, err := randomIdentifier("rtb", 18)
	if err != nil {
		return BootstrapCredential{}, err
	}
	secretBytes := make([]byte, 32)
	if _, err := rand.Read(secretBytes); err != nil {
		return BootstrapCredential{}, err
	}
	secret := base64.RawURLEncoding.EncodeToString(secretBytes)
	secretHash := sha256.Sum256(secretBytes)
	created, err := persistence.CreateBootstrap(ctx, domain.Bootstrap{
		BootstrapID: bootstrapID, Spec: input.Spec, SecretHash: secretHash,
		CreatedBy: input.CreatedBy, CreatedAt: input.Now,
	})
	if err != nil {
		return BootstrapCredential{}, err
	}
	return BootstrapCredential{BootstrapID: created.BootstrapID, Secret: secret, ExpiresAt: created.Spec.ExpiresAt}, nil
}

func normalizeRequestedCapabilities(values []string) []string {
	normalized := make([]string, 0, len(values))
	for _, value := range values {
		normalized = append(normalized, strings.TrimSpace(value))
	}
	slices.Sort(normalized)
	return slices.Compact(normalized)
}

func validRequestedCapabilities(values []string) bool {
	if len(values) == 0 || len(values) > 32 {
		return false
	}
	for _, value := range values {
		if !domain.ValidCapability(value) {
			return false
		}
	}
	return true
}

type ExchangeBootstrapCapabilities interface {
	ExchangeBootstrap(context.Context, domain.BootstrapExchange, string) (domain.Bootstrap, bool, error)
}

type RuntimeTokenIssuer interface {
	Issue(domain.PrincipalClaims) (string, error)
}

type ExchangeBootstrapInput struct {
	BootstrapID string
	Secret      string
	PublicKey   []byte
	Nonce       []byte
	Signature   []byte
	Now         time.Time
	Issuer      string
	TokenTTL    time.Duration
}

type RuntimePrincipalToken struct {
	AccessToken         string
	TokenType           string
	ExpiresAt           time.Time
	TenantID            string
	UserID              string
	RuntimeID           string
	ExecutionProfile    string
	Audience            string
	FencingRevision     string
	Authorization       domain.AuthorizationSnapshot
	Assurance           string
	PublicKeyThumbprint string
	Replayed            bool
}

func ExchangeBootstrap(ctx context.Context, capabilities ExchangeBootstrapCapabilities, issuer RuntimeTokenIssuer, input ExchangeBootstrapInput) (RuntimePrincipalToken, error) {
	secretBytes, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.Secret))
	if err != nil || len(secretBytes) != 32 {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	exchange := domain.BootstrapExchange{
		BootstrapID: input.BootstrapID, SecretHash: sha256.Sum256(secretBytes), PublicKey: input.PublicKey,
		Nonce: input.Nonce, Signature: input.Signature, Now: input.Now,
	}.Normalize()
	if capabilities == nil || issuer == nil || strings.TrimSpace(input.Issuer) == "" || input.TokenTTL <= 0 {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	if err := exchange.ValidateProof(); err != nil {
		return RuntimePrincipalToken{}, err
	}
	thumbprint, err := domain.PublicKeyThumbprint(exchange.PublicKey)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	bootstrap, replayed, err := capabilities.ExchangeBootstrap(ctx, exchange, thumbprint)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	claims, err := domain.ClaimsFromBootstrap(bootstrap, input.Issuer, input.TokenTTL)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	token, err := issuer.Issue(claims)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	return RuntimePrincipalToken{
		AccessToken: token, TokenType: "DPoP", ExpiresAt: claims.ExpiresAt, TenantID: claims.TenantID,
		UserID: claims.UserID, RuntimeID: claims.RuntimeID, ExecutionProfile: claims.ExecutionProfile, Audience: claims.Audience,
		FencingRevision: claims.FencingRevision, Authorization: claims.Authorization, Assurance: claims.Assurance, PublicKeyThumbprint: claims.PublicKeyThumbprint,
		Replayed: replayed,
	}, nil
}

func randomIdentifier(prefix string, size int) (string, error) {
	value := make([]byte, size)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return prefix + "_" + base64.RawURLEncoding.EncodeToString(value), nil
}

type RevokePrincipalCapabilities interface {
	RevokePrincipal(context.Context, string, string, string, string, time.Time) error
}

type RevokePrincipalInput struct {
	TenantID     string
	RuntimeID    string
	FencingToken string
	ActorID      string
	Now          time.Time
}

func RevokePrincipal(ctx context.Context, capabilities RevokePrincipalCapabilities, input RevokePrincipalInput) error {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.RuntimeID = strings.TrimSpace(input.RuntimeID)
	input.FencingToken = strings.TrimSpace(input.FencingToken)
	input.ActorID = strings.TrimSpace(input.ActorID)
	input.Now = input.Now.UTC()
	if capabilities == nil || !domain.ValidIdentity(input.TenantID) || !domain.ValidIdentity(input.RuntimeID) ||
		!domain.ValidFencingToken(input.FencingToken) || !domain.ValidIdentity(input.ActorID) || input.Now.IsZero() {
		return domain.ErrInvalid
	}
	return capabilities.RevokePrincipal(ctx, input.TenantID, input.RuntimeID, input.FencingToken, input.ActorID, input.Now)
}
