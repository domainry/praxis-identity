package rolegovernance

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"regexp"
	"slices"
	"strings"
)

type Operation string

const (
	PublishPermissions Operation = "permissions"
	PublishFields      Operation = "field_permissions"
	DisableRole        Operation = "disable"
	ChangeMemberScope  Operation = "member_scope_context"
)

const roleKeyPrefix = "praxis_t_"
const MaxLocalRoleKeyLength = 191 - len(roleKeyPrefix) - sha256.Size*2 - 1

// Domainry v0.2.135 persists role revisions in an installation-wide key space.
// Tenant-owned role definitions therefore need an unambiguous owner prefix.
func TenantRolePrefix(tenantID string) string {
	sum := sha256.Sum256([]byte(tenantID))
	return roleKeyPrefix + hex.EncodeToString(sum[:]) + "_"
}

const roleKeyDigestEnd = len(roleKeyPrefix) + sha256.Size*2

type RoleKey string

func (key RoleKey) HasTenantPrefix() bool {
	return len(key) > roleKeyDigestEnd+1 &&
		strings.HasPrefix(string(key), roleKeyPrefix) &&
		key[roleKeyDigestEnd] == '_'
}

func (key RoleKey) HasTenantDigest() bool {
	return digest.MatchString(string(key)[len(roleKeyPrefix):roleKeyDigestEnd])
}

func (key RoleKey) IsTenantScoped() bool {
	return key.HasTenantPrefix() && key.HasTenantDigest()
}

func DisplayRoleKey(key string) string {
	if RoleKey(key).IsTenantScoped() {
		return key[roleKeyDigestEnd+1:]
	}
	return key
}

var identifier = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
var digest = regexp.MustCompile(`^[a-f0-9]{64}$`)

type Actor struct {
	TenantID, UserID, AuthorizationRevision string
}

func (actor Actor) Valid() bool {
	return identifier.MatchString(actor.TenantID) && identifier.MatchString(actor.UserID) && identifier.MatchString(actor.AuthorizationRevision)
}

type Permission struct {
	PermissionKey string `json:"permission_key"`
	DataScope     string `json:"data_scope"`
}

type FieldPermission struct {
	Resource string `json:"resource"`
	Field    string `json:"field"`
	Visible  bool   `json:"visible"`
	Editable bool   `json:"editable"`
	Masked   bool   `json:"masked,omitempty"`
}

type Draft struct {
	Operation        Operation
	Permissions      []Permission
	FieldPermissions []FieldPermission
}

func (draft Draft) Digest() string {
	permissions := slices.Clone(draft.Permissions)
	slices.SortFunc(permissions, func(a, b Permission) int { return strings.Compare(a.PermissionKey, b.PermissionKey) })
	fields := slices.Clone(draft.FieldPermissions)
	slices.SortFunc(fields, func(a, b FieldPermission) int {
		if order := strings.Compare(a.Resource, b.Resource); order != 0 {
			return order
		}
		return strings.Compare(a.Field, b.Field)
	})
	canonical, _ := json.Marshal(Draft{Operation: draft.Operation, Permissions: permissions, FieldPermissions: fields})
	sum := sha256.Sum256(canonical)
	return hex.EncodeToString(sum[:])
}

type Publication struct {
	Actor      Actor
	ResourceID string
	SchemaHash string
	DraftHash  string
}

func (value Publication) Valid() bool {
	return value.Actor.Valid() && identifier.MatchString(value.ResourceID) && digest.MatchString(value.SchemaHash) && digest.MatchString(value.DraftHash)
}

type MemberScope struct {
	OrgID         string `json:"org_id"`
	SupportOrgID  string `json:"support_org_id,omitempty"`
	ManagerUserID string `json:"manager_user_id,omitempty"`
}

func (scope MemberScope) Digest() string {
	canonical, _ := json.Marshal(struct {
		Operation Operation
		Scope     MemberScope
	}{ChangeMemberScope, scope})
	sum := sha256.Sum256(canonical)
	return hex.EncodeToString(sum[:])
}

type PreviewProof struct {
	ID          string `json:"operation_id"`
	SchemaHash  string `json:"schema_hash"`
	ExpiresAtMS int64  `json:"expires_at_ms"`
	Proof       string `json:"proof"`
}
