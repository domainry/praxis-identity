package runtimeidentity

import (
	"crypto/sha256"
	"encoding/hex"
	"strings"
	"time"
)

type SecurityEventType string

const (
	SecurityEventBootstrapIssued                SecurityEventType = "runtime.bootstrap_issued"
	SecurityEventBootstrapExchanged             SecurityEventType = "runtime.bootstrap_exchanged"
	SecurityEventPrincipalTokenIssued           SecurityEventType = "runtime.principal_token_issued"
	SecurityEventAudienceTokenIssued            SecurityEventType = "runtime.audience_token_issued"
	SecurityEventConnectionTicketIssued         SecurityEventType = "runtime.connection_ticket_issued"
	SecurityEventPrincipalRevoked               SecurityEventType = "runtime.principal_revoked"
	SecurityEventBootstrapIssueRejected         SecurityEventType = "runtime.bootstrap_issue_rejected"
	SecurityEventBootstrapExchangeRejected      SecurityEventType = "runtime.bootstrap_exchange_rejected"
	SecurityEventPrincipalIntrospectionRejected SecurityEventType = "runtime.principal_introspection_rejected"
	SecurityEventAudienceTokenRejected          SecurityEventType = "runtime.audience_token_rejected"
	SecurityEventConnectionTicketRejected       SecurityEventType = "runtime.connection_ticket_rejected"
	SecurityEventPrincipalRevokeRejected        SecurityEventType = "runtime.principal_revoke_rejected"
)

type SecurityEventOutcome string

const (
	SecurityEventSucceeded SecurityEventOutcome = "succeeded"
	SecurityEventRejected  SecurityEventOutcome = "rejected"
)

type SecurityResourceKind string

const (
	SecurityResourceBootstrap        SecurityResourceKind = "bootstrap"
	SecurityResourcePrincipal        SecurityResourceKind = "principal"
	SecurityResourcePrincipalToken   SecurityResourceKind = "principal_token"
	SecurityResourceAudienceToken    SecurityResourceKind = "audience_token"
	SecurityResourceConnectionTicket SecurityResourceKind = "connection_ticket"
	SecurityResourceRequestTarget    SecurityResourceKind = "request_target"
)

const (
	SecurityReasonCompleted               = "completed"
	SecurityReasonTenantScopeMismatch     = "tenant_scope_mismatch"
	SecurityReasonBootstrapInvalid        = "bootstrap_invalid"
	SecurityReasonAuthorizationDenied     = "authorization_denied"
	SecurityReasonRuntimePrincipalInvalid = "runtime_principal_invalid"
)

type SecurityEvent struct {
	TenantID       string
	RuntimeID      string
	Event          SecurityEventType
	Outcome        SecurityEventOutcome
	ActorID        string
	ResourceKind   SecurityResourceKind
	ResourceDigest string
	Audience       string
	Capability     string
	Purpose        string
	Reason         string
	OccurredAt     time.Time
}

func (value SecurityEvent) Normalize() SecurityEvent {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.RuntimeID = strings.TrimSpace(value.RuntimeID)
	value.Event = SecurityEventType(strings.TrimSpace(string(value.Event)))
	value.Outcome = SecurityEventOutcome(strings.TrimSpace(string(value.Outcome)))
	value.ActorID = strings.TrimSpace(value.ActorID)
	value.ResourceKind = SecurityResourceKind(strings.TrimSpace(string(value.ResourceKind)))
	value.ResourceDigest = strings.ToLower(strings.TrimSpace(value.ResourceDigest))
	value.Audience = strings.TrimSpace(value.Audience)
	value.Capability = strings.TrimSpace(value.Capability)
	value.Purpose = strings.TrimSpace(value.Purpose)
	value.Reason = strings.TrimSpace(value.Reason)
	value.OccurredAt = value.OccurredAt.UTC()
	return value
}

func (value SecurityEvent) HasValidResourceDigest() bool {
	return len(value.ResourceDigest) == sha256.Size*2 && validSHA256Hex(value.ResourceDigest)
}

func (value SecurityEvent) HasValidEnvelope() bool {
	return validSecurityEventType(value.Event) &&
		validSecurityResourceKind(value.ResourceKind) &&
		value.HasValidResourceDigest()
}

func (value SecurityEvent) HasValidOptionalIdentities() bool {
	return ValidOptionalIdentity(value.TenantID) &&
		ValidOptionalIdentity(value.RuntimeID) &&
		ValidOptionalIdentity(value.ActorID)
}

func (value SecurityEvent) HasValidAudienceField() bool {
	return value.Audience == "" || ValidIdentity(value.Audience)
}

func (value SecurityEvent) HasValidCapabilityField() bool {
	return value.Capability == "" || ValidCapability(value.Capability)
}

func (value SecurityEvent) HasValidPurposeField() bool {
	return value.Purpose == "" || ValidIdentity(value.Purpose)
}

func (value SecurityEvent) HasValidOptionalScope() bool {
	return value.HasValidAudienceField() &&
		value.HasValidCapabilityField() &&
		value.HasValidPurposeField()
}

func (value SecurityEvent) HasValidOutcome() bool {
	return validSecurityEventOutcome(value.Outcome)
}

func (value SecurityEvent) HasValidOutcomeAndTimestamp() bool {
	return value.HasValidOutcome() &&
		validSecurityReason(value.Reason) &&
		!value.OccurredAt.IsZero()
}

func (value SecurityEvent) HasRequiredSuccessFields() bool {
	return value.TenantID != "" &&
		value.RuntimeID != "" &&
		value.ActorID != ""
}

func (value SecurityEvent) HasScopePresence(wantAudience, wantCapability, wantPurpose bool) bool {
	return (value.Audience != "") == wantAudience &&
		(value.Capability != "") == wantCapability &&
		(value.Purpose != "") == wantPurpose
}

func (value SecurityEvent) HasValidShape() bool {
	switch value.Event {
	case SecurityEventBootstrapIssued, SecurityEventBootstrapExchanged:
		return value.ResourceKind == SecurityResourceBootstrap && value.HasScopePresence(true, false, false)
	case SecurityEventPrincipalTokenIssued:
		return value.ResourceKind == SecurityResourcePrincipalToken && value.HasScopePresence(true, false, false)
	case SecurityEventAudienceTokenIssued:
		return value.ResourceKind == SecurityResourceAudienceToken && value.HasScopePresence(true, true, false)
	case SecurityEventConnectionTicketIssued:
		return value.ResourceKind == SecurityResourceConnectionTicket && value.HasScopePresence(true, true, true)
	case SecurityEventPrincipalRevoked:
		return value.ResourceKind == SecurityResourcePrincipal && value.HasScopePresence(false, false, false)
	case SecurityEventBootstrapIssueRejected, SecurityEventBootstrapExchangeRejected, SecurityEventPrincipalRevokeRejected:
		return value.ResourceKind == SecurityResourceRequestTarget && value.HasScopePresence(false, false, false)
	case SecurityEventPrincipalIntrospectionRejected:
		return value.ResourceKind == SecurityResourceRequestTarget && value.HasScopePresence(true, false, false)
	case SecurityEventAudienceTokenRejected:
		return value.ResourceKind == SecurityResourcePrincipalToken && value.HasScopePresence(true, true, false)
	case SecurityEventConnectionTicketRejected:
		return value.ResourceKind == SecurityResourceRequestTarget && value.HasScopePresence(true, true, true)
	default:
		return false
	}
}

func (value SecurityEvent) Validate() error {
	value = value.Normalize()
	if !value.HasValidEnvelope() || !value.HasValidOptionalIdentities() ||
		!value.HasValidOptionalScope() || !value.HasValidOutcomeAndTimestamp() {
		return ErrInvalid
	}
	if securityEventRejected(value.Event) != (value.Outcome == SecurityEventRejected) {
		return ErrInvalid
	}
	if (value.RuntimeID != "" || value.ActorID != "") && value.TenantID == "" {
		return ErrInvalid
	}
	if value.Outcome == SecurityEventSucceeded &&
		(!value.HasRequiredSuccessFields() || value.Reason != SecurityReasonCompleted) {
		return ErrInvalid
	}
	if !value.HasValidShape() {
		return ErrInvalid
	}
	return nil
}

func (SecurityEvent) String() string   { return "[redacted runtime security event]" }
func (SecurityEvent) GoString() string { return "[redacted runtime security event]" }

func SecurityResourceDigest(kind SecurityResourceKind, identifier string) string {
	digest := sha256.Sum256([]byte("praxis-runtime-security-resource-v1\x00" + string(kind) + "\x00" + strings.TrimSpace(identifier)))
	return hex.EncodeToString(digest[:])
}

func ValidOptionalIdentity(value string) bool {
	value = strings.TrimSpace(value)
	return value == "" || ValidIdentity(value)
}

func validSHA256Hex(value string) bool {
	decoded, err := hex.DecodeString(value)
	return err == nil && len(decoded) == sha256.Size
}

func validSecurityEventType(value SecurityEventType) bool {
	switch value {
	case SecurityEventBootstrapIssued,
		SecurityEventBootstrapExchanged,
		SecurityEventPrincipalTokenIssued,
		SecurityEventAudienceTokenIssued,
		SecurityEventConnectionTicketIssued,
		SecurityEventPrincipalRevoked,
		SecurityEventBootstrapIssueRejected,
		SecurityEventBootstrapExchangeRejected,
		SecurityEventPrincipalIntrospectionRejected,
		SecurityEventAudienceTokenRejected,
		SecurityEventConnectionTicketRejected,
		SecurityEventPrincipalRevokeRejected:
		return true
	default:
		return false
	}
}

func validSecurityResourceKind(value SecurityResourceKind) bool {
	switch value {
	case SecurityResourceBootstrap,
		SecurityResourcePrincipal,
		SecurityResourcePrincipalToken,
		SecurityResourceAudienceToken,
		SecurityResourceConnectionTicket,
		SecurityResourceRequestTarget:
		return true
	default:
		return false
	}
}

func validSecurityEventOutcome(value SecurityEventOutcome) bool {
	return value == SecurityEventSucceeded || value == SecurityEventRejected
}

func validSecurityReason(value string) bool {
	switch value {
	case SecurityReasonCompleted,
		SecurityReasonTenantScopeMismatch,
		SecurityReasonBootstrapInvalid,
		SecurityReasonAuthorizationDenied,
		SecurityReasonRuntimePrincipalInvalid:
		return true
	default:
		return false
	}
}

func securityEventRejected(value SecurityEventType) bool {
	switch value {
	case SecurityEventBootstrapIssueRejected,
		SecurityEventBootstrapExchangeRejected,
		SecurityEventPrincipalIntrospectionRejected,
		SecurityEventAudienceTokenRejected,
		SecurityEventConnectionTicketRejected,
		SecurityEventPrincipalRevokeRejected:
		return true
	default:
		return false
	}
}
