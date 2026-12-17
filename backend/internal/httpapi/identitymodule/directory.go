package identitymodule

import (
	"bytes"
	"crypto/sha256"
	"encoding/json"
	"io"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"time"
)

const DirectoryBase = SSOManagementBasePath + "/directory/"
const DirectoryAPI = "/api/identity-scim/v2/"
const scimAudience = "domainry-identity-scim"
const scimLabel = "Praxis SCIM 2.0"

type directoryGrant struct {
	Resource string `json:"resource"`
	Action   string `json:"action"`
}

var provision = directoryGrant{"identity.scim", "provision"}

type directoryKey struct {
	ID          string           `json:"credential_id"`
	Account     string           `json:"user_id"`
	Application string           `json:"application_key"`
	Label       string           `json:"label"`
	Audiences   []string         `json:"audiences"`
	Grants      []directoryGrant `json:"grants"`
	Expires     string           `json:"expires_at"`
	Status      string           `json:"status"`
	Last        string           `json:"last_used_at,omitempty"`
	Token       string           `json:"token,omitempty"`
}

func (k directoryKey) valid(account string) bool {
	return k.Account == account && k.Application == account && k.Label == scimLabel && len(k.Audiences) == 1 && k.Audiences[0] == scimAudience && len(k.Grants) == 1 && k.Grants[0] == provision && organizationUnitIdentifier.MatchString(k.ID)
}

type directoryEvent struct {
	At       string `json:"at"`
	Method   string `json:"method"`
	Resource string `json:"resource"`
	Status   int    `json:"status"`
}
type directoryRecord struct {
	digest [32]byte
	id     string
	events []directoryEvent
}

// Keep a bounded window for live troubleshooting. Identity owns durable
// mutation audits. Never retain request payloads, user names or raw tokens.
type Directory struct {
	owner   http.Handler
	origins map[string]struct{}
	mu      sync.Mutex
	recent  []directoryRecord
}

func NewDirectory(owner http.Handler, origins []string) *Directory {
	return &Directory{owner: owner, origins: trustedManagementOrigins(origins)}
}
func (d *Directory) remember(key directoryKey) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if len(d.recent) >= 256 {
		d.recent = d.recent[1:]
	}
	d.recent = append(d.recent, directoryRecord{digest: sha256.Sum256([]byte(key.Token)), id: key.ID})
}
func (d *Directory) events(keys []directoryKey) []directoryEvent {
	d.mu.Lock()
	defer d.mu.Unlock()
	result := []directoryEvent{}
	for _, r := range d.recent {
		for _, k := range keys {
			if k.ID == r.id {
				result = append(result, r.events...)
				break
			}
		}
	}
	return result
}

type directoryWriter struct {
	http.ResponseWriter
	status int
}

func (w *directoryWriter) WriteHeader(status int) {
	w.status = status
	w.ResponseWriter.WriteHeader(status)
}

var directoryResource = regexp.MustCompile(`^(Users|Groups|ServiceProviderConfig|Schemas|ResourceTypes)(/[A-Za-z0-9_.:-]+)?$`)

func (d *Directory) Public(w http.ResponseWriter, r *http.Request) {
	path, ok := strings.CutPrefix(r.URL.Path, DirectoryAPI)
	if !ok || r.URL.RawPath != "" || !directoryResource.MatchString(path) || len(r.Header.Values("Cookie")) != 0 || len(r.Header.Values("Authorization")) != 1 {
		writeError(w, 401, "directory.bearer_required")
		return
	}
	forwarded := r.Clone(r.Context())
	forwarded.URL.Path = "/scim/v2/" + path
	forwarded.Header = make(http.Header)
	for _, key := range []string{"Authorization", "Content-Type", "If-Match", "If-None-Match", "Accept", "Idempotency-Key"} {
		forwarded.Header[key] = r.Header.Values(key)
	}
	w.Header().Set("Cache-Control", "no-store")
	out := &directoryWriter{w, 200}
	d.owner.ServeHTTP(out, forwarded)
	key := sha256.Sum256([]byte(strings.TrimSpace(strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer "))))
	resource, _, _ := strings.Cut(path, "/")
	d.mu.Lock()
	defer d.mu.Unlock()
	for i := range d.recent {
		entry := &d.recent[i]
		if entry.digest != key {
			continue
		}
		entry.events = append([]directoryEvent{{time.Now().UTC().Format(time.RFC3339Nano), r.Method, resource, out.status}}, entry.events...)
		if len(entry.events) > 50 {
			entry.events = entry.events[:50]
		}
		break
	}
}
func (d *Directory) Manage(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	path, ok := strings.CutPrefix(r.URL.Path, DirectoryBase)
	parts := strings.Split(path, "/")
	if !ok || r.URL.RawPath != "" || r.URL.RawQuery != "" || len(parts) != 2 || !organizationUnitIdentifier.MatchString(parts[0]) || parts[1] != "tokens" || parts[0] == "." || parts[0] == ".." {
		writeNotFound(w, r)
		return
	}
	account := parts[0]
	base := "/identity/service-accounts/" + account + "/credentials"
	call := func(method, path string, body []byte) *managementResponseCapture {
		req := r.Clone(r.Context())
		req.Method = method
		req.URL.Path = path
		req.Body = io.NopCloser(bytes.NewReader(body))
		req.ContentLength = int64(len(body))
		if method == "GET" {
			req.Header.Del("Idempotency-Key")
			req.Header.Del("Content-Type")
		}
		cap := newManagementResponseCapture()
		d.owner.ServeHTTP(cap, req)
		if cap.overflow {
			writeError(w, 502, "directory.invalid_response")
			return nil
		}
		if cap.status >= 300 {
			writeSSOOwnerError(w, cap)
			return nil
		}
		return cap
	}
	var in struct {
		Action string `json:"action"`
		ID     string `json:"id"`
	}
	switch r.Method {
	case "GET":
	case "POST":
		if !validateEnterpriseWriteBoundary(w, r, d.origins) || !requireSSOMutationHeader(w, r) || !decodeManagementJSON(w, r, 1024, "directory.invalid", &in) {
			return
		}
		if in.Action != "issue" && in.Action != "rotate" && in.Action != "revoke" || in.Action == "issue" && in.ID != "" {
			writeError(w, 400, "directory.invalid")
			return
		}
	default:
		writeMethodNotAllowed(w, r)
		return
	}
	listed := call("GET", base, nil)
	if listed == nil {
		return
	}
	var all []directoryKey
	if json.Unmarshal(listed.body.Bytes(), &all) != nil {
		writeError(w, 502, "directory.invalid_response")
		return
	}
	keys := []directoryKey{}
	found := false
	for _, k := range all {
		if !k.valid(account) {
			continue
		}
		k.Token = ""
		keys = append(keys, k)
		if in.ID == k.ID && k.Status == "active" {
			found = true
		}
	}
	w.Header().Set("Content-Type", "application/json")
	if r.Method == "GET" {
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": keys, "events": d.events(keys)})
		return
	}
	if in.Action != "issue" && !found {
		writeNotFound(w, r)
		return
	}
	var result *managementResponseCapture
	switch in.Action {
	case "issue":
		payload, _ := json.Marshal(map[string]any{"application_key": account, "label": scimLabel, "audiences": []string{scimAudience}, "grants": []directoryGrant{provision}, "expires_at": time.Now().UTC().AddDate(0, 3, 0).Format(time.RFC3339)})
		result = call("POST", base, payload)
	case "rotate":
		result = call("POST", base+"/"+in.ID+"/rotate", nil)
	case "revoke":
		if call("DELETE", base+"/"+in.ID, nil) != nil {
			w.WriteHeader(204)
		}
		return
	}
	if result == nil {
		return
	}
	var issued directoryKey
	if json.Unmarshal(result.body.Bytes(), &issued) != nil || !issued.valid(account) || issued.Token == "" {
		writeError(w, 502, "directory.invalid_response")
		return
	}
	d.remember(issued)
	w.WriteHeader(201)
	_ = json.NewEncoder(w).Encode(map[string]string{"token": issued.Token})
}
