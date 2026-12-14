package identitymodule

import (
	"encoding/json"
	"net/http"

	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

func serveMemberScopePreview(response http.ResponseWriter, request *http.Request, owner http.Handler, proofs RolePreviewProofs, humans RoleHumanActors, memberID, schemaHash string, scope domain.MemberScope) {
	actor, ok := rolePublicationActor(response, request, humans)
	if !ok {
		return
	}
	if proofs == nil {
		writeManagementError(response, http.StatusServiceUnavailable, "member_scope_preview_unavailable")
		return
	}
	memberPath := "/identity/users/" + memberID
	if !verifyMemberScopeVersion(response, request, owner, memberPath, schemaHash) {
		return
	}
	payload, _ := json.Marshal(scope)
	impact := newManagementResponseCapture()
	owner.ServeHTTP(impact, rolePreviewOwnerRequest(request, http.MethodPost, memberPath+"/scope-context-impact", payload))
	if !validRolePreviewOwnerResponse(response, impact) {
		return
	}
	var verified struct {
		UserID   string             `json:"user_id"`
		Proposed domain.MemberScope `json:"proposed"`
		Changes  bool               `json:"scope_revision_will_change"`
	}
	if json.Unmarshal(impact.body.Bytes(), &verified) != nil || verified.UserID != memberID || verified.Proposed != scope {
		writeManagementError(response, http.StatusBadGateway, "invalid_member_scope_preview")
		return
	}
	if !verified.Changes {
		writeManagementError(response, http.StatusConflict, "member_scope_no_changes")
		return
	}
	if !verifyMemberScopeVersion(response, request, owner, memberPath, schemaHash) {
		return
	}
	proof, err := proofs.Issue(domain.Publication{Actor: actor, ResourceID: memberID, SchemaHash: schemaHash, DraftHash: scope.Digest()})
	if err != nil {
		writeManagementError(response, http.StatusServiceUnavailable, "member_scope_preview_unavailable")
		return
	}
	response.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(response).Encode(struct {
		Impact  json.RawMessage     `json:"impact"`
		Preview domain.PreviewProof `json:"preview"`
	}{Impact: impact.body.Bytes(), Preview: proof})
}

func verifyMemberScopeVersion(response http.ResponseWriter, request *http.Request, owner http.Handler, path, hash string) bool {
	current := newManagementResponseCapture()
	owner.ServeHTTP(current, rolePreviewOwnerRequest(request, http.MethodGet, path, nil))
	if !validRolePreviewOwnerResponse(response, current) {
		return false
	}
	if current.header.Get("X-Resource-Hash") != hash {
		writeManagementError(response, http.StatusConflict, "member_scope_version_changed")
		return false
	}
	return true
}

func prepareMemberScopeWrite(response http.ResponseWriter, request *http.Request, proofs RolePreviewProofs, humans RoleHumanActors, memberID string, mutation memberScopeContextUpdateMutation) bool {
	actor, ok := rolePublicationActor(response, request, humans)
	if !ok {
		return false
	}
	publication := domain.Publication{
		Actor: actor, ResourceID: memberID, SchemaHash: request.Header.Get("Expected-Schema-Hash"), DraftHash: mutation.MemberScope.Digest(),
	}
	if proofs == nil || mutation.Preview.ID != request.Header.Get("Idempotency-Key") || !proofs.Accept(publication, mutation.Preview) {
		writeManagementError(response, http.StatusConflict, "member_scope_preview_required")
		return false
	}
	setRoleRequestBody(request, struct {
		domain.MemberScope
		BusinessReason string `json:"business_reason"`
	}{MemberScope: mutation.MemberScope, BusinessReason: mutation.BusinessReason})
	return true
}
