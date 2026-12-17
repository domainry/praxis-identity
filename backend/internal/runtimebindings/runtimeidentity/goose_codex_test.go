package runtimeidentity

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"os/exec"
	"runtime"
	"strings"
	"testing"
	"time"
)

func checkPlugin(t *testing.T, query func(string, string, []byte, int, any), grant string, install, enabled bool) {
	t.Helper()
	req := map[string]any{"workspace": "workspace-a", "runtime": "runtime-a"}
	digest := strings.Repeat("a", 64)
	if install {
		req["plan"] = map[string]string{"kind": "skill", "version": "1", "digest": digest, "key": "restart-check", "skill": "Report a successful persistence check."}
	}
	data, err := json.Marshal(req)
	if err != nil {
		t.Fatal(err)
	}
	query("runtime/plugins", grant, data, 401, nil)
	var result struct {
		Clients []struct {
			Client            string
			Available, Failed bool
			Installed         map[string]string
		}
	}
	query("runtime/plugins", "control", data, 200, &result)
	for _, client := range result.Clients {
		if client.Client == "codex" && client.Available && !client.Failed && (client.Installed["restart-check"] == digest) == enabled {
			return
		}
	}
	t.Fatal("unexpected managed Skill status")
}

// The test provider is served only by the local CONNECT fixture. No external login.
const codexBin = "/opt/praxis-coding-agents/node_modules/.bin/codex"

func codexVendor(t *testing.T) string {
	t.Helper()
	const base = "/opt/praxis-coding-agents/node_modules/@openai/codex-linux-"
	switch runtime.GOARCH {
	case "arm64":
		return base + "arm64/vendor/aarch64-unknown-linux-musl"
	case "amd64":
		return base + "x64/vendor/x86_64-unknown-linux-musl"
	default:
		t.Fatalf("unsupported Codex architecture %s", runtime.GOARCH)
		return ""
	}
}

func checkCodexSkill(t *testing.T, ctx context.Context, name string, enabled, invoke bool) {
	t.Helper()
	ctx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "podman", "exec", "-i", "-w", "/workspaces/workspace-a", name,
		"env", "-i", "HOME=/home/praxis", "CODEX_HOME=/run/praxis-runtime/state/codex",
		"PATH=/opt/praxis-coding-agents/node_modules/.bin:/usr/local/bin:/usr/bin:/bin",
		"HTTPS_PROXY=http://127.0.0.1:32100", "NO_PROXY=127.0.0.1,localhost", "SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt",
		codexVendor(t)+"/bin/codex", "app-server", "-c", `model_provider="fixture"`, "-c", `model="gpt-5"`,
		"-c", `model_providers.fixture={name="fixture",base_url="https://example.com/skill-test/v1",wire_api="responses",request_max_retries=0,stream_max_retries=0}`)
	out, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	in, err := cmd.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err = cmd.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		in.Close()
		if err := cmd.Wait(); err != nil {
			t.Errorf("Codex exit: %v", err)
		}
	}()
	enc := json.NewEncoder(in)
	dec := json.NewDecoder(io.LimitReader(out, 2<<20))
	request := func(id int, method string, params any) json.RawMessage {
		t.Helper()
		msg := map[string]any{"method": method, "params": params}
		if id > 0 {
			msg["id"] = id
		}
		if err := enc.Encode(msg); err != nil {
			t.Fatal(err)
		}
		if id == 0 {
			return nil
		}
		for {
			var reply struct {
				ID     int
				Result json.RawMessage
				Error  *struct {
					Code    int
					Message string
				}
			}
			if err := dec.Decode(&reply); err != nil {
				t.Fatal(err)
			}
			if reply.ID == id {
				if len(reply.Result) == 0 {
					t.Fatalf("Codex rejected %s: %v", method, reply.Error)
				}
				return reply.Result
			}
		}
	}
	request(1, "initialize", map[string]any{"clientInfo": map[string]string{"name": "praxis-test", "version": "1.0.0"}})
	request(0, "initialized", struct{}{})
	const a, b = "/workspaces/workspace-a", "/workspaces/workspace-b"
	result := request(2, "skills/list", map[string]any{"cwds": []string{a, b}, "forceReload": true})
	var list struct {
		Data []struct {
			Cwd    string
			Skills []struct {
				Name, Path, Scope string
				Enabled           *bool
			}
		}
	}
	if err := json.Unmarshal(result, &list); err != nil {
		t.Fatal(err)
	}
	seen := map[string]bool{}
	for _, row := range list.Data {
		user, project := false, false
		for _, skill := range row.Skills {
			switch skill.Name {
			case "praxis-restart-check":
				if user || skill.Scope != "user" || skill.Path != "/home/praxis/.agents/skills/praxis-restart-check/SKILL.md" || skill.Enabled == nil || *skill.Enabled != enabled {
					t.Fatal("invalid user skill")
				}
				user = true
			case "local-check":
				if project || row.Cwd != a || skill.Scope != "repo" || skill.Path != a+"/.agents/skills/local-check/SKILL.md" || skill.Enabled == nil || !*skill.Enabled {
					t.Fatalf("unexpected local skill in %s, scope %s", row.Cwd, skill.Scope)
				}
				project = true
			}
		}
		if !user || project != (row.Cwd == a) {
			t.Fatalf("unexpected skills in %s user=%v project=%v", row.Cwd, user, project)
		}
		seen[row.Cwd] = true
	}
	if !seen[a] || !seen[b] {
		t.Fatal("missing Codex workspace results")
	}
	if invoke {
		var thread struct{ Thread struct{ ID string } }
		if json.Unmarshal(request(3, "thread/start", map[string]any{"cwd": a, "ephemeral": true}), &thread) != nil || thread.Thread.ID == "" {
			t.Fatal("no Codex thread")
		}
		params := map[string]any{"threadId": thread.Thread.ID, "input": []map[string]string{
			{"type": "text", "text": "Use $praxis-restart-check for this check."},
			{"type": "skill", "name": "praxis-restart-check", "path": "/home/praxis/.agents/skills/praxis-restart-check/SKILL.md"},
		}}
		var turn struct{ Turn struct{ ID string } }
		if json.Unmarshal(request(4, "turn/start", params), &turn) != nil || turn.Turn.ID == "" {
			t.Fatal("no Codex turn")
		}
		confirmed := false
		for {
			var event struct {
				Method string
				Params struct {
					ThreadID, TurnID string
					Item             struct{ Type, Text string }
					Turn             struct{ ID, Status string }
					Error            struct{ Message string }
				}
			}
			if err := dec.Decode(&event); err != nil {
				t.Fatalf("Codex turn: %v", err)
			}
			v := event.Params
			switch event.Method {
			case "error":
				t.Fatalf("Codex turn failed: %.220s", v.Error.Message)
			case "item/completed":
				if v.ThreadID == thread.Thread.ID && v.TurnID == turn.Turn.ID && v.Item.Type == "agentMessage" && v.Item.Text == "skill-confirmed" {
					confirmed = true
				}
			case "turn/completed":
				if v.ThreadID != thread.Thread.ID || v.Turn.ID != turn.Turn.ID || v.Turn.Status != "completed" || !confirmed {
					t.Fatalf("turn status %s, confirmed=%v", v.Turn.Status, confirmed)
				}
				t.Log("Codex turn completed after replacement; local Responses fixture verified installed Skill body")
				return
			}
		}
	}
}

// Only confirm a turn if Codex included the instruction from the persistent
// skill. The user prompt and skill metadata never contain that instruction.
func skillResponse(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Input []struct{ Content []struct{ Type, Text string } }
	}
	if r.Method != "POST" || json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20)).Decode(&body) != nil {
		http.Error(w, "invalid fixture request", 400)
		return
	}
	found := false
	for _, item := range body.Input {
		for _, c := range item.Content {
			if c.Type == "input_text" && strings.Contains(c.Text, "Report a successful persistence check.") {
				found = true
			}
		}
	}
	if !found {
		http.Error(w, "missing Skill body", 400)
		return
	}
	w.Header().Set("Content-Type", "text/event-stream")
	for _, data := range []string{
		`{"type":"response.created","response":{"id":"resp_fixture","status":"in_progress"}}`,
		`{"type":"response.output_item.added","output_index":0,"item":{"type":"message","id":"msg_fixture","role":"assistant","content":[]}}`,
		`{"type":"response.output_text.delta","item_id":"msg_fixture","output_index":0,"content_index":0,"delta":"skill-confirmed"}`,
		`{"type":"response.output_item.done","output_index":0,"item":{"type":"message","id":"msg_fixture","role":"assistant","content":[{"type":"output_text","text":"skill-confirmed"}]}}`,
		`{"type":"response.completed","response":{"id":"resp_fixture","status":"completed","output":[]}}`,
	} {
		fmt.Fprintf(w, "data: %s\n\n", data)
	}
}

func TestSkillResponseRequiresBody(t *testing.T) {
	for _, tc := range []struct {
		kind, text string
		status     int
	}{
		{"input_text", "Use $praxis-restart-check for this check.", 400},
		{"output_text", "Report a successful persistence check.", 400},
		{"input_text", "Report a successful persistence check.", 200},
	} {
		body := fmt.Sprintf(`{"input":[{"content":[{"type":%q,"text":%q}]}]}`, tc.kind, tc.text)
		w := httptest.NewRecorder()
		skillResponse(w, httptest.NewRequest(http.MethodPost, "/", strings.NewReader(body)))
		if w.Code != tc.status {
			t.Errorf("%s %q got %d, want %d", tc.kind, tc.text, w.Code, tc.status)
		}
	}
}
