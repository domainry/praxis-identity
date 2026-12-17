package composition

import (
	"encoding/json"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

func exerciseMove(t *testing.T, owner http.Handler, admin string) {
	const origin = "https://console.test"
	orgs := identityhttp.OrganizationUnitManagementAlias(owner, origin)
	count := 0
	send := func(method, path, body, hash string, allowed bool) (string, string) {
		count++
		req := httptest.NewRequest(method, identityhttp.OrganizationUnitManagementBasePath+path, strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer "+admin)
		if method != "GET" {
			req.Header.Set("Content-Type", "application/json")
			req.Header.Set("Idempotency-Key", "org-test-"+strconv.Itoa(count))
			req.Header.Set("Builder-Task-ID", "org-test-"+strconv.Itoa(count))
			req.Header.Set("Expected-Schema-Hash", hash)
			req.Header.Set("Origin", origin)
		}
		w := httptest.NewRecorder()
		orgs.ServeHTTP(w, req)
		if allowed && (w.Code < 200 || w.Code >= 300) || !allowed && (w.Code < 400 || w.Code >= 500) {
			t.Fatalf("%s %s got %d %s", method, path, w.Code, w.Body)
		}
		var out struct {
			Path string `json:"path"`
		}
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		return w.Header().Get("X-Resource-Hash"), out.Path
	}
	a := "orgunit_" + strings.Repeat("a", 32)
	b := "orgunit_" + strings.Repeat("b", 32)
	c := "orgunit_" + strings.Repeat("c", 32)
	payload := func(id, name, parent string, create bool) string {
		v := map[string]any{"name": name, "code": name, "node_type": "department", "sort_order": 1}
		if create {
			v["organization_unit_id"] = id
		} else {
			v["status"] = "active"
		}
		if parent != "" {
			v["parent_id"] = parent
		}
		raw, _ := json.Marshal(v)
		return string(raw)
	}
	send("POST", "", payload(a, "AAA", "", true), "empty", true)
	send("POST", "", payload(b, "BBB", "", true), "empty", true)
	send("POST", "", payload(c, "CCC", a, true), "empty", true)
	hash, _ := send("GET", a, "", "", true)
	send("PATCH", a, payload(a, "AAA", c, false), hash, false)
	send("PATCH", a, payload(a, "AAA", b, false), hash, true)
	hash, _ = send("GET", a, "", "", true)
	if _, path := send("GET", c, "", "", true); path != "/"+b+"/"+a+"/"+c {
		t.Fatal(path)
	}
	send("PATCH", a, payload(a, "AAA", "", false), hash, true)
	if _, path := send("GET", c, "", "", true); path != "/"+a+"/"+c {
		t.Fatal(path)
	}
}
