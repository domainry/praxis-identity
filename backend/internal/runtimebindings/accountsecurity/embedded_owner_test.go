package accountsecurity

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func TestSecurityProfilePresentsDisabledFactorAsRevokedAndOmitsPending(t *testing.T) {
	wire := ownerSecurityProfile{MFAFactors: []ownerFactor{
		{ID: "factor-disabled", Type: "totp", Status: "disabled"},
		{ID: "factor-pending", Type: "totp", Status: "pending"},
	}}
	profile, err := wire.profile("member-a")
	if err != nil || len(profile.Factors) != 1 || profile.Factors[0].ID != "factor-disabled" || profile.Factors[0].Status != "revoked" {
		t.Fatalf("unexpected projected profile after revocation: %v", err)
	}
}

func TestMemberSecurityProjectsOnlyCountsForOpaqueSessionsAndExternalAccounts(t *testing.T) {
	owner, err := NewEmbeddedOwner(http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		if request.Method != http.MethodGet || request.URL.Path != "/identity/users/member-a/security" {
			t.Errorf("unexpected embedded request %s %s", request.Method, request.URL.Path)
			writer.WriteHeader(http.StatusNotFound)
			return
		}
		_, _ = writer.Write([]byte(`{"sessions":[{"session_id":"_opaque-session-sentinel"},{"session_id":"-opaque-session-sentinel"}],"active_sessions":2,"external_accounts":[{"display_name":"<external-account-sentinel>"}],"mfa_factors":[]}`))
	}))
	if err != nil {
		t.Fatal(err)
	}
	profile, err := owner.MemberSecurity(t.Context(), "test-access-token", "member-a")
	if err != nil || profile.ActiveSessions != 2 || profile.ExternalAccountCount != 1 {
		t.Fatalf("expected the authoritative counts, got %+v, %v", profile, err)
	}
	projected, err := json.Marshal(profile)
	if err != nil || strings.Contains(string(projected), "sentinel") {
		t.Fatal("opaque owner metadata escaped the projection")
	}
}
