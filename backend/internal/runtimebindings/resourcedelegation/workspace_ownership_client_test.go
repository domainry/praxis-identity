package resourcedelegation

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/netip"
	"strings"
	"testing"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

type workspaceOwnershipTokenProviderStub struct {
	token    string
	tenantID string
	calls    int
}

func (stub *workspaceOwnershipTokenProviderStub) WorkspaceOwnershipToken(_ context.Context, tenantID string) (string, error) {
	stub.calls++
	stub.tenantID = tenantID
	return stub.token, nil
}

func TestWorkspaceOwnershipClientUsesBackendTokenAndMinimalRequest(t *testing.T) {
	tokens := &workspaceOwnershipTokenProviderStub{token: "service-token"}
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.Method != http.MethodPost || request.URL.Path != workspaceOwnershipPath || request.URL.RawQuery != "" ||
			request.Header.Get("Authorization") != "Bearer service-token" || request.Header.Get("Content-Type") != "application/json" ||
			request.Header.Get("Accept") != "application/json" {
			t.Fatalf("method=%q path=%q query=%q headers=%v", request.Method, request.URL.Path, request.URL.RawQuery, request.Header)
		}
		response.WriteHeader(http.StatusNoContent)
	}))
	defer server.Close()
	client, err := NewWorkspaceOwnershipClient(server.URL, true, "", "", tokens)
	if err != nil {
		t.Fatal(err)
	}

	err = client.ValidateWorkspaceOwnership(context.Background(), handlers.ValidateWorkspaceOwnershipInput{
		TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a",
	})

	if err != nil || tokens.calls != 1 || tokens.tenantID != "tenant-a" {
		t.Fatalf("err=%v calls=%d tenant=%q", err, tokens.calls, tokens.tenantID)
	}
}

func TestWorkspaceOwnershipClientMapsIndistinguishableControlDenials(t *testing.T) {
	tokens := &workspaceOwnershipTokenProviderStub{token: "service-token"}
	server := httptest.NewServer(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		response.WriteHeader(http.StatusForbidden)
		_, _ = response.Write([]byte(`{"error":"workspace_unavailable"}`))
	}))
	defer server.Close()
	client, err := NewWorkspaceOwnershipClient(server.URL, true, "", "", tokens)
	if err != nil {
		t.Fatal(err)
	}

	err = client.ValidateWorkspaceOwnership(context.Background(), handlers.ValidateWorkspaceOwnershipInput{
		TenantID: "tenant-a", UserID: "user-a", WorkspaceID: "workspace-a",
	})

	if err != domain.ErrForbidden || strings.Contains(err.Error(), "workspace-a") {
		t.Fatalf("err=%v", err)
	}
}

func TestWorkspaceOwnershipEndpointRejectsInfrastructureAddresses(t *testing.T) {
	for _, endpoint := range []string{
		"https://168.63.129.16", "https://169.254.169.254", "https://100.100.100.200",
		"https://[fd00:ec2::254]", "https://[fd20:ce::254]",
	} {
		if _, err := validateWorkspaceOwnershipEndpoint(endpoint, false, ""); err == nil {
			t.Fatalf("forbidden endpoint %q was accepted", endpoint)
		}
	}
	for _, value := range []string{
		"168.63.129.16", "169.254.169.254", "100.100.100.200", "fd00:ec2::254", "fd20:ce::254",
	} {
		address := netip.MustParseAddr(value)
		if allowedWorkspaceOwnershipAddress(address, false, "control.example.test", false) ||
			allowedWorkspaceOwnershipAddress(address, true, "control", true) {
			t.Fatalf("forbidden address %s was accepted", value)
		}
	}
}
