package composition

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	sdk "github.com/domainry/domainry-identity-sdk"
	scope "github.com/domainry/domainry-identity-sdk/application"
)

type testDirectory struct{ sdk.Projection }

func (testDirectory) ListUsers(ctx context.Context, _ sdk.ProjectionQuery) ([]sdk.User, error) {
	s, ok := scope.ScopeFromContext(ctx)
	if !ok || s.TenantID != "org" || s.ApplicationKey != identityApplicationKey {
		return nil, fmt.Errorf("tenant scope missing")
	}
	return []sdk.User{{UserID: "active", Name: "Member", Email: "private@example.com", Status: sdk.UserStatusActive}, {UserID: "inactive"}}, nil
}
func (testDirectory) ListRoles(context.Context, sdk.ProjectionQuery) ([]sdk.Role, error) {
	return nil, nil
}
func (testDirectory) ListUserRoleAssignments(context.Context, sdk.UserRoleAssignmentQuery) ([]sdk.UserRoleAssignment, error) {
	return nil, nil
}
func TestDirectoryRequiresFreshScopedSignature(t *testing.T) {
	key := strings.Repeat("a", 64)
	handler := workflowDirectory(testDirectory{}, key)
	for _, tt := range []struct {
		age    int64
		signed bool
		want   int
	}{{0, false, 403}, {120, true, 403}, {0, true, 200}} {
		body := fmt.Sprintf(`{"Tenant":"org","Nonce":"01234567890123456789012345678901","At":%d}`, time.Now().Unix()-tt.age)
		r := httptest.NewRequest("POST", "/internal/workflow/v1", strings.NewReader(body))
		if tt.signed {
			h := hmac.New(sha256.New, []byte(key))
			h.Write([]byte(body))
			r.Header.Set("X-Workflow-MAC", hex.EncodeToString(h.Sum(nil)))
		}
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, r)
		if rec.Code != tt.want || strings.Contains(rec.Body.String(), "private") || strings.Contains(rec.Body.String(), "inactive") || tt.want == 200 && !strings.Contains(rec.Body.String(), "Member") {
			t.Fatal(rec.Code, rec.Body.String())
		}
	}
}
