package serviceidentity

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type permissionCatalogPersistenceStub struct {
	snapshotRequest  identitysdk.PermissionSourceSnapshotRequest
	reconcileRequest identitysdk.PermissionReconcileRequest
}

func (stub *permissionCatalogPersistenceStub) CurrentSourceSnapshot(
	_ context.Context,
	request identitysdk.PermissionSourceSnapshotRequest,
) (identitysdk.PermissionSourceSnapshot, error) {
	stub.snapshotRequest = request
	hash, err := identitysdk.PermissionSnapshotHash(request.SourceOwner, nil)
	return identitysdk.PermissionSourceSnapshot{SourceOwner: request.SourceOwner, SnapshotHash: hash}, err
}

func (stub *permissionCatalogPersistenceStub) Reconcile(
	_ context.Context,
	request identitysdk.PermissionReconcileRequest,
) (identitysdk.PermissionReconcileReceipt, error) {
	stub.reconcileRequest = request
	return identitysdk.PermissionReconcileReceipt{
		SourceOwner: request.SourceOwner, PreviousSnapshotHash: request.PreviousSnapshotHash,
		SnapshotHash: request.SnapshotHash, DefinitionCount: len(request.Definitions), Unchanged: len(request.Definitions),
	}, nil
}

type permissionCatalogVerifierStub struct {
	grant    domain.Grant
	tenantID string
}

func (stub *permissionCatalogVerifierStub) VerifyServicePrincipal(
	_ string,
	_ string,
	_ string,
	grant domain.Grant,
	_ time.Time,
) (domain.PrincipalClaims, error) {
	stub.grant = grant
	tenantID := stub.tenantID
	if tenantID == "" {
		tenantID = "tenant-a"
	}
	return domain.PrincipalClaims{
		Subject: "service:praxis-secret", ApplicationKey: "praxis-secret", TenantID: tenantID,
		Grants: []domain.Grant{grant}, Assurance: domain.WorkloadKeyAssurance,
	}, nil
}

func TestPermissionCatalogRoutesBindSourceOwnerToServicePrincipal(t *testing.T) {
	persistence := &permissionCatalogPersistenceStub{}
	verifier := &permissionCatalogVerifierStub{}
	routes, err := NewPermissionCatalogRoutes(persistence, verifier, "https://identity.example.test/runtime", "tenant-a")
	if err != nil {
		t.Fatal(err)
	}
	body := bytes.NewBufferString(`{"source_owner":"service:praxis-secret"}`)
	request := httptest.NewRequest(http.MethodPost, permissionCatalogBasePath+"/source-snapshot", body)
	request.Header.Set("Authorization", "Bearer signed-service-token")
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, request)
	if response.Code != http.StatusOK || persistence.snapshotRequest.SourceOwner != "service:praxis-secret" ||
		verifier.grant != permissionCatalogReadGrant {
		t.Fatalf("status=%d request=%+v grant=%+v body=%s", response.Code, persistence.snapshotRequest, verifier.grant, response.Body.String())
	}

	body = bytes.NewBufferString(`{"source_owner":"service:praxis-llm-usage"}`)
	request = httptest.NewRequest(http.MethodPost, permissionCatalogBasePath+"/source-snapshot", body)
	request.Header.Set("Authorization", "Bearer signed-service-token")
	request.Header.Set("Content-Type", "application/json")
	response = httptest.NewRecorder()
	routes.ServeHTTP(response, request)
	if response.Code != http.StatusBadRequest {
		t.Fatalf("cross-application source owner status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestPermissionCatalogRoutesReconcileExactSnapshotAndRejectSelfReportedTenant(t *testing.T) {
	persistence := &permissionCatalogPersistenceStub{}
	verifier := &permissionCatalogVerifierStub{}
	routes, err := NewPermissionCatalogRoutes(persistence, verifier, "https://identity.example.test/runtime", "tenant-a")
	if err != nil {
		t.Fatal(err)
	}
	input, err := identitysdk.NewPermissionReconcileRequest("service:praxis-secret", "", nil)
	if err != nil {
		t.Fatal(err)
	}
	body, err := json.Marshal(input)
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodPut, permissionCatalogBasePath+"/reconcile", bytes.NewReader(body))
	request.Header.Set("Authorization", "Bearer signed-service-token")
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, request)
	if response.Code != http.StatusOK || persistence.reconcileRequest.SnapshotHash != input.SnapshotHash ||
		verifier.grant != permissionCatalogReconcileGrant {
		t.Fatalf("status=%d request=%+v grant=%+v body=%s", response.Code, persistence.reconcileRequest, verifier.grant, response.Body.String())
	}

	request = httptest.NewRequest(http.MethodPut, permissionCatalogBasePath+"/reconcile", bytes.NewReader(body))
	request.Header.Set("Authorization", "Bearer signed-service-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("X-Tenant-ID", "tenant-b")
	response = httptest.NewRecorder()
	routes.ServeHTTP(response, request)
	if response.Code != http.StatusBadRequest {
		t.Fatalf("self-reported tenant status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestPermissionCatalogRoutesRejectWorkloadFromAnotherTenant(t *testing.T) {
	persistence := &permissionCatalogPersistenceStub{}
	verifier := &permissionCatalogVerifierStub{tenantID: "tenant-b"}
	routes, err := NewPermissionCatalogRoutes(
		persistence, verifier, "https://identity.example.test/runtime", "tenant-a",
	)
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(
		http.MethodPost,
		permissionCatalogBasePath+"/source-snapshot",
		bytes.NewBufferString(`{"source_owner":"service:praxis-secret"}`),
	)
	request.Header.Set("Authorization", "Bearer signed-service-token")
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, request)
	if response.Code != http.StatusUnauthorized || persistence.snapshotRequest.SourceOwner != "" {
		t.Fatalf("cross-tenant status=%d request=%+v body=%s", response.Code, persistence.snapshotRequest, response.Body.String())
	}
}
