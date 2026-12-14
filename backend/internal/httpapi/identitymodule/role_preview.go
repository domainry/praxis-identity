package identitymodule

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

type RolePreviewProofs interface {
	Issue(domain.Publication) (domain.PreviewProof, error)
	Accept(domain.Publication, domain.PreviewProof) bool
}

type RoleHumanActors interface {
	ActiveHuman(context.Context, domain.Actor) (bool, error)
}

func (value roleImpactPreview) valid() bool {
	if !roleSchemaHash.MatchString(value.SchemaHash) {
		return false
	}
	switch value.Operation {
	case domain.PublishPermissions:
		return validRolePermissions(value.Permissions) && value.FieldPermissions == nil
	case domain.PublishFields:
		return value.FieldPermissions != nil && validFieldPermissions(value.FieldPermissions) && value.Permissions == nil
	case domain.DisableRole:
		return value.Permissions == nil && value.FieldPermissions == nil
	default:
		return false
	}
}

func rolePublicationActor(response http.ResponseWriter, request *http.Request, humans RoleHumanActors) (domain.Actor, bool) {
	identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
	p := identity.Principal
	actor := domain.Actor{TenantID: p.TenantID, UserID: p.UserID, AuthorizationRevision: p.AuthorizationRevision}
	if !ok || !p.Known || p.Workload != nil || !actor.Valid() {
		writeManagementError(response, http.StatusForbidden, "role_human_principal_required")
		return domain.Actor{}, false
	}
	if humans == nil {
		writeManagementError(response, http.StatusServiceUnavailable, "role_preview_unavailable")
		return domain.Actor{}, false
	}
	active, err := humans.ActiveHuman(request.Context(), actor)
	if err != nil {
		writeManagementError(response, http.StatusServiceUnavailable, "role_preview_unavailable")
		return domain.Actor{}, false
	}
	if !active {
		writeManagementError(response, http.StatusForbidden, "role_human_principal_required")
		return domain.Actor{}, false
	}
	return actor, true
}

func rolePreviewOwnerRequest(request *http.Request, method, path string, payload []byte) *http.Request {
	forwarded := request.Clone(request.Context())
	forwarded.Method = method
	forwarded.URL.Path, forwarded.URL.RawPath, forwarded.URL.RawQuery = path, "", ""
	forwarded.RequestURI = path
	forwarded.Body = io.NopCloser(bytes.NewReader(payload))
	forwarded.ContentLength = int64(len(payload))
	return forwarded
}

func setRoleRequestBody(request *http.Request, value any) {
	payload, _ := json.Marshal(value)
	request.Body = io.NopCloser(bytes.NewReader(payload))
	request.ContentLength = int64(len(payload))
}

type roleOwnerIdentity struct {
	ID     string `json:"role_id"`
	Key    string `json:"key"`
	Scope  string `json:"scope_type"`
	Tenant string `json:"tenant_id"`
}

func loadRoleOwnerIdentity(response http.ResponseWriter, request *http.Request, owner http.Handler, roleID string) (roleOwnerIdentity, bool) {
	resource := newManagementResponseCapture()
	owner.ServeHTTP(resource, rolePreviewOwnerRequest(request, http.MethodGet, "/identity/roles/"+roleID, nil))
	if !validRolePreviewOwnerResponse(response, resource) {
		return roleOwnerIdentity{}, false
	}
	var role roleOwnerIdentity
	if json.Unmarshal(resource.body.Bytes(), &role) != nil || role.ID != roleID {
		writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
		return roleOwnerIdentity{}, false
	}
	return role, true
}

func requireOwnedRole(response http.ResponseWriter, request *http.Request, owner http.Handler, roleID string, actor domain.Actor) bool {
	role, ok := loadRoleOwnerIdentity(response, request, owner, roleID)
	if !ok {
		return false
	}
	if role.Scope != "tenant" || role.Tenant != actor.TenantID || !strings.HasPrefix(role.Key, domain.TenantRolePrefix(actor.TenantID)) {
		writeManagementError(response, http.StatusForbidden, "role_tenant_key_required")
		return false
	}
	return true
}

func allowRolePolicyRead(response http.ResponseWriter, request *http.Request, owner http.Handler, roleID string) bool {
	role, ok := loadRoleOwnerIdentity(response, request, owner, roleID)
	if !ok {
		return false
	}
	if role.Scope == "global" {
		return true
	}
	identity, authenticated := identitysdk.RequestIdentityFromContext(request.Context())
	if !authenticated || !identity.Principal.Known || role.Scope != "tenant" || role.Tenant != identity.Principal.TenantID ||
		!strings.HasPrefix(role.Key, domain.TenantRolePrefix(role.Tenant)) {
		writeManagementError(response, http.StatusForbidden, "role_tenant_key_required")
		return false
	}
	return true
}

func serveRolePreview(response http.ResponseWriter, request *http.Request, owner http.Handler, proofs RolePreviewProofs, humans RoleHumanActors, roleID string, preview roleImpactPreview) {
	actor, ok := rolePublicationActor(response, request, humans)
	if !ok {
		return
	}
	if proofs == nil {
		writeManagementError(response, http.StatusServiceUnavailable, "role_preview_unavailable")
		return
	}
	if !requireOwnedRole(response, request, owner, roleID, actor) {
		return
	}
	base := "/identity/roles/" + roleID
	configurationPath := base + "/permissions"
	if preview.Operation == domain.PublishFields {
		configurationPath = base + "/field-permissions"
	}
	configuration := newManagementResponseCapture()
	owner.ServeHTTP(configuration, rolePreviewOwnerRequest(request, http.MethodGet, configurationPath, nil))
	if !validRolePreviewOwnerResponse(response, configuration) {
		return
	}
	if configuration.header.Get("X-Resource-Hash") != preview.SchemaHash {
		writeManagementError(response, http.StatusConflict, "role_preview_version_changed")
		return
	}
	draft := domain.Draft{Operation: preview.Operation, Permissions: preview.Permissions, FieldPermissions: preview.FieldPermissions}
	var proposed struct {
		Role struct {
			Permissions      []rolePermission      `json:"permissions"`
			FieldPermissions []roleDefinitionField `json:"field_permissions,omitempty"`
		} `json:"role"`
	}
	switch preview.Operation {
	case domain.PublishPermissions:
		proposed.Role.Permissions = preview.Permissions
	case domain.PublishFields:
		// The impact calculation compares permissions too. Retain the currently
		// assigned permissions when this operation only changes field rules.
		current := newManagementResponseCapture()
		owner.ServeHTTP(current, rolePreviewOwnerRequest(request, http.MethodGet, base+"/permissions", nil))
		if !validRolePreviewOwnerResponse(response, current) {
			return
		}
		if current.header.Get("X-Resource-Hash") != preview.SchemaHash {
			writeManagementError(response, http.StatusConflict, "role_preview_version_changed")
			return
		}
		if json.Unmarshal(current.body.Bytes(), &proposed.Role.Permissions) != nil {
			writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
			return
		}
		proposed.Role.FieldPermissions = make([]roleDefinitionField, len(preview.FieldPermissions))
		for index, field := range preview.FieldPermissions {
			proposed.Role.FieldPermissions[index] = roleDefinitionField{
				ObjectKey: field.Resource, FieldKey: field.Field, Read: field.Visible,
				Write: field.Editable, Export: field.Visible, Masked: field.Masked,
			}
		}
	case domain.DisableRole:
		proposed.Role.Permissions = []rolePermission{}
	}
	payload, _ := json.Marshal(proposed)
	impact := newManagementResponseCapture()
	owner.ServeHTTP(impact, rolePreviewOwnerRequest(request, http.MethodPost, base+"/impact-preview", payload))
	if !validRolePreviewOwnerResponse(response, impact) {
		return
	}
	var impactRole struct {
		RoleID string `json:"role_key"`
	}
	if json.Unmarshal(impact.body.Bytes(), &impactRole) != nil || impactRole.RoleID != roleID {
		writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
		return
	}
	confirmed := newManagementResponseCapture()
	owner.ServeHTTP(confirmed, rolePreviewOwnerRequest(request, http.MethodGet, configurationPath, nil))
	if !validRolePreviewOwnerResponse(response, confirmed) {
		return
	}
	if confirmed.header.Get("X-Resource-Hash") != preview.SchemaHash {
		writeManagementError(response, http.StatusConflict, "role_preview_version_changed")
		return
	}
	proof, err := proofs.Issue(domain.Publication{Actor: actor, ResourceID: roleID, SchemaHash: preview.SchemaHash, DraftHash: draft.Digest()})
	if err != nil {
		writeManagementError(response, http.StatusServiceUnavailable, "role_preview_unavailable")
		return
	}
	response.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(response).Encode(struct {
		Impact  json.RawMessage     `json:"impact"`
		Preview domain.PreviewProof `json:"preview"`
	}{Impact: impact.body.Bytes(), Preview: proof})
}

func preparePreviewedRoleWrite(response http.ResponseWriter, request *http.Request, owner http.Handler, proofs RolePreviewProofs, humans RoleHumanActors, roleID string, draft domain.Draft, proof domain.PreviewProof, reason string) bool {
	actor, ok := rolePublicationActor(response, request, humans)
	if !ok {
		return false
	}
	hash := request.Header.Get("Expected-Schema-Hash")
	if proofs == nil || proof.ID != request.Header.Get("Idempotency-Key") || !proofs.Accept(domain.Publication{
		Actor: actor, ResourceID: roleID, SchemaHash: hash, DraftHash: draft.Digest(),
	}, proof) {
		writeManagementError(response, http.StatusConflict, "role_preview_required")
		return false
	}
	if !requireOwnedRole(response, request, owner, roleID, actor) {
		return false
	}
	var payload []byte
	switch draft.Operation {
	case domain.PublishPermissions:
		payload, _ = json.Marshal(struct {
			Permissions    []rolePermission `json:"permissions"`
			BusinessReason string           `json:"business_reason"`
		}{draft.Permissions, reason})
	case domain.PublishFields:
		payload, _ = json.Marshal(struct {
			FieldPermissions []fieldPermission `json:"field_permissions"`
			BusinessReason   string            `json:"business_reason"`
		}{draft.FieldPermissions, reason})
	case domain.DisableRole:
		payload, _ = json.Marshal(struct {
			BusinessReason string `json:"business_reason"`
		}{reason})
	}
	request.Body = io.NopCloser(bytes.NewReader(payload))
	request.ContentLength = int64(len(payload))
	return true
}

func validRolePreviewOwnerResponse(response http.ResponseWriter, capture *managementResponseCapture) bool {
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
		return false
	}
	if capture.status != http.StatusOK {
		copyRoleResponseHeaders(response.Header(), capture.header)
		response.WriteHeader(capture.status)
		_, _ = response.Write(capture.body.Bytes())
		return false
	}
	return true
}

type roleDefinitionField struct {
	ObjectKey string `json:"object_key"`
	FieldKey  string `json:"field_key"`
	Read      bool   `json:"read"`
	Write     bool   `json:"write"`
	Export    bool   `json:"export"`
	Masked    bool   `json:"masked,omitempty"`
}
