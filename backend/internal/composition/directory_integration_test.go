package composition

import (
	"encoding/json"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

func exerciseDirectory(t *testing.T, owner http.Handler, binding identitysdk.Binding, admin string) {
	const origin = "https://console.test"
	directory := identityhttp.NewDirectory(owner, []string{origin})
	count := 0
	send := func(handler http.Handler, method, path, token, body string, status int) map[string]any {
		count++
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer "+token)
		if method != "GET" {
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Idempotency-Key", "directory-test-"+strconv.Itoa(count))
			req.Header.Set("Origin", origin)
			if path == "/identity/users" {
				req.Header.Set("Builder-Task-ID", "setup")
				req.Header.Set("Expected-Schema-Hash", "empty")
			}
		}
		if strings.HasPrefix(path, identityhttp.DirectoryAPI) {
			req.Header.Set("Content-Type", "application/scim+json")
			req.Header.Del("Idempotency-Key")
			req.Header.Del("Origin")
		}
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, req)
		if w.Code != status {
			if w.Code >= 400 {
				t.Log(w.Body.String())
			}
			t.Fatalf("%s %s got %d expected %d", method, path, w.Code, status)
		}
		var out map[string]any
		if w.Body.Len() != 0 {
			if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
				t.Fatal(err)
			}
		}
		return out
	}
	send(owner, "POST", "/identity/users", admin, `{"user_id":"svc_directory","name":"Directory","email":"directory@example.org","account_type":"service","org_id":"organization-default","status":"active"}`, 201)
	const path = identityhttp.DirectoryBase + "svc_directory/tokens"
	middleware, err := identityhttp.NewMiddleware(binding)
	if err != nil {
		t.Fatal(err)
	}
	manage := middleware.Authenticate(middleware.RequirePasswordChanged(middleware.RequirePermission("auth.providers.setup", http.HandlerFunc(directory.Manage))))
	public := http.HandlerFunc(directory.Public)
	issued := send(manage, "POST", path, admin, `{"action":"issue"}`, 201)
	token := issued["token"].(string)
	send(public, "GET", identityhttp.DirectoryAPI+"ServiceProviderConfig", token, "", 200)

	const base = identityhttp.DirectoryAPI
	const enterprise = "urn:ietf:params:scim:schemas:extension:enterprise:2.0:User"
	user := send(public, "POST", base+"Users", token, `{"schemas":["urn:ietf:params:scim:schemas:core:2.0:User","urn:ietf:params:scim:schemas:extension:enterprise:2.0:User"],"userName":"join@example.org","displayName":"Test","active":true,"urn:ietf:params:scim:schemas:extension:enterprise:2.0:User":{"department":"Sales"}}`, 201)
	id := user["id"].(string)
	group := send(public, "POST", base+"Groups", token, `{"schemas":["urn:ietf:params:scim:schemas:core:2.0:Group"],"displayName":"Sales","members":[{"value":"`+id+`"}]}`, 201)
	gid := group["id"].(string)
	if len(send(public, "GET", base+"Groups/"+gid, token, "", 200)["members"].([]any)) != 1 {
		t.Fatal("group membership")
	}
	const patch = `{"schemas":["urn:ietf:params:scim:api:messages:2.0:PatchOp"],"Operations":[`
	send(public, "PATCH", base+"Users/"+id, token, patch+`{"op":"replace","path":"`+enterprise+`:department","value":"Support"}]}`, 200)
	if send(public, "GET", base+"Users/"+id, token, "", 200)[enterprise].(map[string]any)["department"] != "Support" {
		t.Fatal("transfer")
	}
	send(public, "PATCH", base+"Users/"+id, token, patch+`{"op":"replace","path":"active","value":false}]}`, 200)
	if send(public, "GET", base+"Users/"+id, token, "", 200)["active"] != false {
		t.Fatal("offboarding")
	}
	if send(owner, "GET", "/identity/users/"+id, admin, "", 200)["status"] != "disabled" {
		t.Fatal("identity account remained active")
	}
	send(manage, "POST", path, admin, `{"action":"issue","audiences":["other"]}`, 400)
	send(manage, "POST", path, admin, `{"action":"rotate","id":"other"}`, 404)
	snapshot := send(identityhttp.MemberManagementAlias(owner, nil, nil), "GET", identityhttp.MemberManagementBasePath+"/"+id+"/effective-access", admin, "", 200)
	if snapshot["known"] != false || snapshot["user_id"] != id {
		t.Fatalf("disabled snapshot known=%v user=%v permissions=%v", snapshot["known"], snapshot["user_id"], snapshot["permissions"])
	}
	current := func() string {
		list := send(manage, "GET", path, admin, "", 200)
		if len(list["events"].([]any)) == 0 {
			t.Fatal("missing directory events")
		}
		for _, raw := range list["keys"].([]any) {
			key := raw.(map[string]any)
			if key["token"] != nil {
				t.Fatal("exposed secret")
			}
			if key["status"] == "active" {
				return key["credential_id"].(string)
			}
		}
		t.Fatal("missing key")
		return ""
	}
	next := send(manage, "POST", path, admin, `{"action":"rotate","id":"`+current()+`"}`, 201)["token"].(string)
	send(public, "GET", base+"Users", token, "", 401)
	send(public, "GET", base+"Users", next, "", 200)
	send(manage, "POST", path, admin, `{"action":"revoke","id":"`+current()+`"}`, 204)
	send(public, "GET", base+"Users", next, "", 401)
}
