package runtimeidentity

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	protocol "github.com/domainry/praxis-protocol/go/v9"
)

type memberFixtureState struct {
	volumes                               map[string]string
	revision                              protocol.EventSequence
	session, grant, principal, thumbprint string
}

// Use the real managed CLI, Identity exchange routes and SQLite store. The
// fixture pins CONNECT to Identity. Node supplies the authenticated reverse channel.
func verifyMemberContainer(t *testing.T, bin, sockets string, cert []byte, credential handlers.BootstrapCredential, r *wireRoutes, state *memberFixtureState) {
	t.Helper()
	if os.Geteuid() == 0 || !filepath.IsAbs(bin) {
		t.Fatal("requires rootless Podman and absolute CLI path")
	}
	ctx, cancel := context.WithTimeout(t.Context(), 45*time.Second)
	defer cancel()
	files := t.TempDir()
	write := func(name string, b []byte) string {
		p := filepath.Join(files, name)
		if err := os.WriteFile(p, b, 0600); err != nil {
			t.Fatal(err)
		}
		return p
	}
	ca := write("ca.crt", pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: cert}))
	var signed struct {
		Bundle    json.RawMessage
		Artifacts []string
		RunID     string
	}
	if guard := os.Getenv("PRAXIS_GUARD_TEST"); guard != "" && state.session != "" {
		path := filepath.Join(files, "signed.json")
		cmd := exec.CommandContext(ctx, guard, "--ignored", "--exact", "service::tests::guard_container_wire")
		cmd.Env = append(os.Environ(), "PRAXIS_TEST_SESSION="+state.session, fmt.Sprintf("PRAXIS_TEST_REVISION=%d", state.revision), "PRAXIS_TEST_ADMISSION_FILE="+path)
		if err := cmd.Run(); err != nil {
			t.Fatalf("Guard fixture failed: %v", err)
		}
		data, err := os.ReadFile(path)
		if err != nil || json.Unmarshal(data, &signed) != nil || len(signed.Artifacts) != 4 || signed.RunID == "" || len(signed.Bundle) == 0 {
			t.Fatal("invalid Guard fixture")
		}
		if err := os.Remove(path); err != nil {
			t.Fatal(err)
		}
	} else {
		signed.Bundle = []byte(`{"contract_version":"praxis-llm-guard-admission-trust-bundle-v1","issuer":"praxis-llm-guard","audience":"praxis-code-runtime","keys":[{"algorithm":"Ed25519","key_id":"21fe31dfa154a261626bf854046fd227","public_key":"11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo"}]}`)
	}
	bundle := write("admission.json", signed.Bundle)
	encode := base64.RawURLEncoding.EncodeToString
	entropy := make([]byte, 32)
	rand.Read(entropy)
	secret := encode(entropy)
	payload, err := json.Marshal(protocol.RuntimeBootstrap{
		Version: protocol.RuntimeBootstrapVersion, RuntimeID: "runtime-a", RuntimeOwnerKey: "owner-a", AccessSecret: secret,
		Identity: protocol.RuntimeIdentityBootstrap{IdentityEndpoint: "https://example.com/praxis/public/runtime-principals/exchange", BootstrapID: credential.BootstrapID, BootstrapSecret: credential.Secret, Audience: "praxis-runtime", ExecutionProfile: "standard", ExpiresAt: protocol.UnixMillis(credential.ExpiresAt.UnixMilli())},
	})
	if err != nil {
		t.Fatal(err)
	}
	readyFile := filepath.Join(sockets, "ready")
	if err := os.Remove(readyFile); err != nil && !os.IsNotExist(err) {
		t.Fatal(err)
	}
	input, err := json.Marshal(map[string]string{"directory": sockets, "secret": secret})
	if err != nil {
		t.Fatal(err)
	}
	node := exec.CommandContext(ctx, os.Getenv("PRAXIS_NODE_TEST"), "--ignored", "--exact", "egress::ingress::member_container_wire", "--nocapture")
	node.Stdin = bytes.NewReader(input)
	node.Stderr = os.Stderr
	if err := node.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() { node.Process.Kill(); node.Wait() }()
	name := "praxis-wire-" + strings.ToLower(rand.Text())
	args := []string{"--runtime=crun", "run", "-d", "--name", name, "--network=none", "--read-only", "--pull=never", "--http-proxy=false", "--userns=keep-id:uid=10001,gid=10001", "--user=10001:10001", "--cap-drop=ALL", "--security-opt=no-new-privileges=true", "--init", "--workdir=/workspaces",
		"--cpus=1", "--memory=256m", "--memory-swap=256m", "--pids-limit=128",
		"--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=256m,mode=1777", "--tmpfs=/run/praxis-runtime/state:rw,noexec,nosuid,nodev,size=64m,mode=0700,U",
		"-v", bin + ":/usr/local/bin/goose:ro", "-v", ca + ":/etc/ssl/certs/ca-certificates.crt:ro", "-v", bundle + ":/run/praxis/admission-trust-bundle.json:ro", "-v", sockets + ":/run/praxis-egress:ro"}
	codex := os.Getenv("PRAXIS_LINUX_CODEX")
	if codex != "" {
		requirements := os.Getenv("PRAXIS_CODEX_REQUIREMENTS")
		if !filepath.IsAbs(codex) || !filepath.IsAbs(requirements) {
			t.Fatal("absolute paths required for Codex and requirements")
		}
		vendor := codexVendor(t)
		bwrap := os.Getenv("PRAXIS_CODEX_BWRAP")
		if !filepath.IsAbs(bwrap) {
			t.Fatal("missing absolute path to bundled bwrap")
		}
		args = append(args, "-v", codex+":"+vendor+"/bin/codex:ro", "-v", bwrap+":"+vendor+"/codex-resources/bwrap:ro")
		args = append(args, "-v", codex+":"+codexBin+":ro", "-v", requirements+":/etc/codex/requirements.toml:ro")
	}
	for _, path := range []string{"/workspaces", "/home/praxis", "/var/lib/praxis"} {
		args = append(args, "-v", state.volumes[path]+":"+path)
	}
	for _, v := range []string{"HOME=/home/praxis", "XDG_CONFIG_HOME=/run/praxis-runtime/state/config", "XDG_DATA_HOME=/run/praxis-runtime/state/data", "PRAXIS_ADMISSION_TRUST_BUNDLE_FILE=/run/praxis/admission-trust-bundle.json", "HTTPS_PROXY=http://127.0.0.1:32100", "https_proxy=http://127.0.0.1:32100", "NO_PROXY=127.0.0.1,localhost", "no_proxy=127.0.0.1,localhost"} {
		args = append(args, "-e", v)
	}
	args = append(args, "docker.io/library/alpine:3.22", "/usr/local/bin/goose", "runtime")
	started := time.Now()
	if out, err := exec.CommandContext(ctx, "podman", args...).CombinedOutput(); err != nil {
		t.Fatalf("start: %v %s", err, out)
	}
	defer func() {
		if err := exec.Command("podman", "rm", "-f", name).Run(); err != nil {
			t.Error("container cleanup failed")
		}
	}()
	launched := time.Since(started)
	limits, err := exec.CommandContext(ctx, "podman", "exec", name, "cat",
		"/sys/fs/cgroup/cpu.max", "/sys/fs/cgroup/memory.max",
		"/sys/fs/cgroup/memory.swap.max", "/sys/fs/cgroup/pids.max").Output()
	if err != nil || strings.Join(strings.Fields(string(limits)), " ") != "100000 100000 268435456 0 128" {
		t.Fatalf("unexpected cgroup v2 limits: %q (%v)", limits, err)
	}
	t.Log("Read back CPU quota 1, memory 256 MiB, swap 0, pids 128")
	deliver := exec.CommandContext(ctx, "podman", "exec", "-i", name, "sh", "-ec", "umask 077; cat >/tmp/.delivery; mv /tmp/.delivery /tmp/praxis-runtime-bootstrap")
	deliver.Stdin = bytes.NewReader(payload)
	if out, err := deliver.CombinedOutput(); err != nil {
		t.Fatalf("delivery: %v %s", err, out)
	}
	delivered := time.Since(started)
	endpoint := ""
	deadline := time.Now().Add(15 * time.Second)
	for endpoint == "" {
		if time.Now().After(deadline) {
			t.Fatal("Node did not authenticate Goose")
		}
		if data, err := os.ReadFile(readyFile); err == nil && len(data) > 0 {
			endpoint = string(data)
			if !strings.HasPrefix(endpoint, "http://127.0.0.1:") {
				t.Fatal("wrong ingress address")
			}
			break
		}
		time.Sleep(25 * time.Millisecond)
	}
	client := http.Client{Transport: &http.Transport{DisableKeepAlives: true}, Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	query := func(path, auth string, payload []byte, status int, body any) {
		t.Helper()
		method := "GET"
		if payload != nil {
			method = "POST"
		}
		req, _ := http.NewRequestWithContext(ctx, method, endpoint+"/praxis/v1/"+path, bytes.NewReader(payload))
		req.Close = true
		if payload != nil {
			req.Header.Set("Content-Type", "application/json")
		}
		switch auth {
		case "activity", "control":
			at := time.Now().Add(10 * time.Second).UnixMilli()
			mac := hmac.New(sha256.New, []byte(secret))
			fmt.Fprintf(mac, "praxis-runtime-%s-v1:v1:%d", auth, at)
			sig := mac.Sum(nil)
			req.Header.Set("X-Praxis-"+auth+"-Token", fmt.Sprintf("v1.%d.%s", at, encode(sig)))
		case "":
		default:
			req.Header.Set("X-Secret-Key", auth)
		}
		res, err := client.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		if res.StatusCode != status {
			t.Fatalf("%s returned HTTP %d", path, res.StatusCode)
		}
		if body != nil {
			if err := json.NewDecoder(io.LimitReader(res.Body, 65536)).Decode(body); err != nil {
				t.Fatal(err)
			}
		}
	}
	var principal struct{ TenantID, UserID, RuntimeID, DpopAccessToken, PublicKeyThumbprint string }
	query("principal", "activity", nil, 200, &principal)
	if principal.TenantID != "tenant-a" || principal.UserID != "user-a" || principal.RuntimeID != "runtime-a" || principal.PublicKeyThumbprint == "" {
		t.Fatal("wrong principal")
	}
	result, err := handlers.IntrospectPrincipal(ctx, r.caps, handlers.IntrospectPrincipalInput{AccessToken: principal.DpopAccessToken, Issuer: "https://example.com", Audience: "praxis-runtime", TenantID: "tenant-a", Now: time.Now().UTC()})
	if err != nil || !result.Active || result.Claims.PublicKeyThumbprint != principal.PublicKeyThumbprint || result.Claims.NodeID != "pool-wire" {
		t.Fatal("inactive or wrong node binding")
	}
	authenticated := time.Since(started)
	query("activity", "activity", nil, 200, nil)
	query("principal", "", nil, 401, nil)
	t.Log("Rootless Goose redeemed SQLite Identity bootstrap over TLS, authenticated ingress, verified principal and activity; unauthenticated principal request denied")

	command, err := json.Marshal(protocol.NewEnsureRuntimeWorkspaceCommand(protocol.EnsureRuntimeWorkspaceCommand{
		CommandID: "cmd-a", WorkspaceID: "workspace-a", PolicyRevision: "policy-a",
		Policy: protocol.RuntimeWorkspacePolicy{WorkspaceDiskBytes: 64 << 20, Execution: protocol.NewRuntimeNativeModelRoute(protocol.RuntimeNativeModelRoute{
			GatewayOrigin: "https://gateway.example.com", RouteKey: "route-a", RouteRevision: "revision-a", Mode: protocol.CodingAgentApprove, InvocationProtocol: protocol.RuntimeModelOpenAIChatCompletions, Capabilities: []protocol.RuntimeModelCapability{protocol.RuntimeModelToolCalling},
		})},
	}))
	if err != nil {
		t.Fatal(err)
	}
	restarted := state.session != ""
	if restarted {
		if state.thumbprint == principal.PublicKeyThumbprint {
			t.Fatal("reused ephemeral key")
		}
		old, err := handlers.IntrospectPrincipal(ctx, r.caps, handlers.IntrospectPrincipalInput{AccessToken: state.principal, Issuer: "https://example.com", Audience: "praxis-runtime", TenantID: "tenant-a", Now: time.Now().UTC()})
		if err != nil || old.Active {
			t.Fatalf("old principal still active or unverifiable: %v", err)
		}
		query("workspaces/workspace-a/files", state.grant, nil, 401, nil)
	}
	query("runtime/workspaces/command", "activity", command, 401, nil)
	var ready protocol.RuntimeWorkspaceCommandResult
	query("runtime/workspaces/command", "control", command, 200, &ready)
	if ready.Workspace.Status != protocol.RuntimeWorkspaceReady || ready.Workspace.WorkspaceID != "workspace-a" || r.successes.Load() < 1 {
		t.Fatal("workspace or model grant not ready")
	}
	parent, err := protocol.IssueRuntimeAccess([]byte(secret), protocol.UnixMillis(time.Now().Add(30*time.Second).UnixMilli()))
	if err != nil {
		t.Fatal(err)
	}
	grant, err := protocol.AttenuateWorkspaceAccess(parent, "workspace-a", protocol.WorkspaceAccessClientV1)
	if err != nil {
		t.Fatal(err)
	}
	query("workspaces/workspace-a/files", grant.Token, nil, 200, nil)
	if os.Getenv("PRAXIS_MEMBER_BENCH") == "1" {
		workspace := time.Since(started)
		out, err := exec.CommandContext(ctx, "podman", "exec", name, "/bin/sh", "-ec", `cd /workspaces/workspace-a; test -w .; cat /sys/fs/cgroup/memory.current; awk '$1=="usage_usec"{print $2}' /sys/fs/cgroup/cpu.stat`).Output()
		if err != nil {
			t.Fatalf("workspace command: %v", err)
		}
		var memory, cpu int64
		if n, err := fmt.Sscan(string(out), &memory, &cpu); err != nil || n != 2 || memory <= 0 || cpu <= 0 {
			t.Fatal("missing cgroup metrics")
		}
		phase := "create"
		if restarted {
			phase = "replace"
		}
		t.Logf("BENCH %s podman_us=%d delivered_us=%d authenticated_us=%d files_us=%d shell_us=%d memory_bytes=%d cpu_us=%d", phase, launched.Microseconds(), delivered.Microseconds(), authenticated.Microseconds(), workspace.Microseconds(), time.Since(started).Microseconds(), memory, cpu)
	}
	query("workspaces/workspace-b/files", grant.Token, nil, 401, nil)
	query("runtime/workspaces/command", grant.Token, command, 401, nil)
	t.Log("Workspace created with model grant, scoped file listing allowed, wrong workspace and unauthorized control rejected")

	const sessions = "workspaces/workspace-a/sessions"
	var session struct{ WorkspaceID, SessionID, Title string }
	run := func(script string) {
		t.Helper()
		if err := exec.CommandContext(ctx, "podman", "exec", name, "/bin/sh", "-ec", script).Run(); err != nil {
			t.Fatalf("personal files check: %v", err)
		}
	}
	if codex != "" {
		if !restarted {
			run(`mkdir -p /workspaces/workspace-b/.git /workspaces/workspace-a/.git /workspaces/workspace-a/.agents/skills/local-check
printf '%s\n' '---' 'name: local-check' 'description: Local check' '---' 'Project only.' > /workspaces/workspace-a/.agents/skills/local-check/SKILL.md`)
		}
		checkPlugin(t, query, grant.Token, !restarted, true)
		checkCodexSkill(t, ctx, name, true, restarted)
		if restarted {
			run(`echo changed >> "$HOME/.agents/skills/praxis-restart-check/SKILL.md"`)
			checkPlugin(t, query, grant.Token, false, false)
			checkCodexSkill(t, ctx, name, false, false)
			t.Log("Codex user Skill discovered in both directories after replacement, project Skill only in workspace-a, user Skill disabled after modification; workspace token cannot manage plugins")
		}
	}
	if !restarted {
		query(sessions, grant.Token, []byte(`{"title":"Restart check"}`), 201, &session)
		if session.SessionID == "" || session.WorkspaceID != "workspace-a" {
			t.Fatal("invalid session")
		}
		state.session = session.SessionID
		if os.Getenv("PRAXIS_GUARD_TEST") != "" {
			var revision protocol.ConversationRevision
			query(sessions+"/"+state.session+"/revision", grant.Token, nil, 200, &revision)
			if string(revision.SessionID) != state.session || revision.WorkspaceID != "workspace-a" {
				t.Fatal("wrong conversation revision scope")
			}
			state.revision = revision.EventSequence
		}
		state.grant = grant.Token
		state.principal = principal.DpopAccessToken
		state.thumbprint = principal.PublicKeyThumbprint
		run(`mkdir -p "$HOME/.agents/skills/probe" "$HOME/.local/bin"
echo personal >"$HOME/.agents/skills/probe/SKILL.md"
printf '#!/bin/sh
echo version-one
' >"$HOME/.local/bin/probe"
chmod 700 "$HOME/.local/bin/probe"
echo unsaved-to-git > /workspaces/workspace-a/draft.txt
echo private >/var/lib/praxis/check
echo transient >/run/praxis-runtime/state/ephemeral`)
		return
	}
	query(sessions+"/"+state.session, grant.Token, nil, 200, &session)
	if session.SessionID != state.session || session.Title != "Restart check" || session.WorkspaceID != "workspace-a" {
		t.Fatal("session did not survive container replacement")
	}
	run(`test "$(cat "$HOME/.agents/skills/probe/SKILL.md")" = personal
test "$("$HOME/.local/bin/probe")" = version-one
test "$(cat /workspaces/workspace-a/draft.txt)" = unsaved-to-git
test "$(cat /var/lib/praxis/check)" = private
test ! -e /run/praxis-runtime/state/ephemeral`)
	wire, err := json.Marshal(map[string]any{"endpoint": endpoint, "parent": parent, "session": state.session, "artifacts": signed.Artifacts, "runId": signed.RunID, "bundle": r.caps.JSONWebKeySet()})
	if err != nil {
		t.Fatal(err)
	}
	sdk := exec.CommandContext(ctx, os.Getenv("PRAXIS_SDK_TEST"), "-test.run", "^TestMemberRelayWire$", "-test.v")
	sdk.Env = append(os.Environ(), "PRAXIS_WIRE_GOOSE=1")
	control := os.Getenv("PRAXIS_CONTROL_RELAY_TEST")
	if control != "" {
		mac := hmac.New(sha256.New, []byte(secret))
		fmt.Fprintf(mac, "praxis-runtime-control-v1:v1:%d", parent.ExpiresAt)
		controlToken := fmt.Sprintf("v1.%d.%s", parent.ExpiresAt, encode(mac.Sum(nil)))
		wire = controlWireInput(t, r, principal.DpopAccessToken, secret, controlToken, result.Claims, wire)
		sdk = exec.CommandContext(ctx, control, "-test.run", "^TestMemberControlRelayWire$", "-test.v")
		sdk.Env = append(os.Environ(), "PRAXIS_WIRE_CONTROL=1")
	}
	sdk.Stdin = bytes.NewReader(wire)
	log, err := sdk.CombinedOutput()
	if err != nil || !bytes.Contains(log, []byte("Goose returned the original session")) {
		t.Fatalf("Relay failed: %v %s", err, log)
	}
	if os.Getenv("PRAXIS_MEMBER_BENCH") == "1" {
		for _, line := range strings.Split(string(log), "\n") {
			if _, metrics, ok := strings.Cut(line, "BENCH relay "); ok {
				t.Log("BENCH relay " + metrics)
			}
		}
	}
	if control != "" {
		if !bytes.Contains(log, []byte("Control connection verified with distinct Identity-issued")) {
			t.Fatal("Control wire missing")
		}
		if !bytes.Contains(log, []byte("Verified live Goose via signed Node polls")) {
			t.Fatal("missing live member verification")
		}
		t.Log("Control verified live Goose identity and ensured the existing workspace through signed outbound Node polls over TLS")
		t.Log("Control exchanged its workload key and issued a workspace connection with Identity-signed node and client tickets; foreign owner denied")
	}
	if len(signed.Artifacts) > 0 {
		if !bytes.Contains(log, []byte("signed Guard prompt accepted")) || !bytes.Contains(log, []byte("old revision rejected")) {
			t.Fatal("SDK did not verify Guard admission")
		}
		t.Log("Guard SQLite evaluated messages and withheld token for blocked input. SDK through Relay and Node: Goose rejected missing, foreign tenant, foreign user and changed content without advancing revision; accepted matching signed prompt and rejected replay after revision advanced")
	}
	t.Log("SDK read the original session over Relay and Node after replacement; wrong signing key and foreign workspace rejected")
	t.Log("Replaced container: session, draft, personal CLI, Skill file and state recovered; tmpfs clear, old principal and workspace token rejected")
}
