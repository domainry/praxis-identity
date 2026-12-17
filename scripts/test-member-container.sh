#!/bin/sh
set -eu
# Build from sibling repos with GOWORK=off. Set the five variables to absolute paths.
# praxis-code (static Linux musl target matching the host architecture)
# cargo build --locked --target aarch64-unknown-linux-musl -p goose-cli --bin goose \
#   --no-default-features --features code-mode,tree-sitter,rustls-tls,bundled-mcp,praxis-runtime,platform-apps,chat-recall
# praxis-node: cargo test --locked --bin praxis-node --no-run (use printed test executable)
# praxis-relay: cargo build --locked --bin praxis-relay
# praxis-sdk: go test -c -o "$PRAXIS_SDK_TEST" .
# praxis-identity/backend: go test -c -o "$PRAXIS_IDENTITY_TEST" ./internal/runtimebindings/runtimeidentity
# Optional Codex check: PRAXIS_LINUX_CODEX points to the native executable from
# @openai/codex-linux-<arch> in praxis-code/deploy/runtime/package-lock.json.
# PRAXIS_CODEX_BWRAP points to codex-resources/bwrap from the same package.
# PRAXIS_CODEX_REQUIREMENTS points to deploy/runtime/codex-requirements.toml.
# Optional Control coordinator and Identity ticket issuance. Build on Linux
# from praxis-control/backend with PRAXIS_CONTROL_RELAY_TEST set to an absolute path:
# GOWORK=off go test -c -o "$PRAXIS_CONTROL_RELAY_TEST" ./internal/composition/relayconnections
if [ -n "${PRAXIS_CONTROL_RELAY_TEST:-}" ]; then
    test -x "$PRAXIS_CONTROL_RELAY_TEST"
    "$PRAXIS_CONTROL_RELAY_TEST" -test.list '^TestMemberControlRelayWire$' | grep -Fx TestMemberControlRelayWire >/dev/null
fi
# Optional signed prompt check: PRAXIS_GUARD_TEST is the Linux executable from
# praxis-llm-guard: cargo test --locked -p praxis-llm-guard --lib --no-run
if [ -n "${PRAXIS_GUARD_TEST:-}" ]; then
    test -x "$PRAXIS_GUARD_TEST"
    "$PRAXIS_GUARD_TEST" --list | grep -Fx 'service::tests::guard_container_wire: test' >/dev/null
fi
if [ -n "${PRAXIS_LINUX_CODEX:-}${PRAXIS_CODEX_BWRAP:-}${PRAXIS_CODEX_REQUIREMENTS:-}" ]; then
    test -x "${PRAXIS_LINUX_CODEX:?}"
    test -x "${PRAXIS_CODEX_BWRAP:?}"
    test -f "${PRAXIS_CODEX_REQUIREMENTS:?}"
fi
[ "$(uname -s)" = Linux ] && [ "$(id -u)" != 0 ] || { echo 'Requires rootless Linux' >&2; exit 1; }
for bin in "${PRAXIS_IDENTITY_TEST:?}" "${PRAXIS_LINUX_GOOSE:?}" "${PRAXIS_NODE_TEST:?}" "${PRAXIS_RELAY_BIN:?}" "${PRAXIS_SDK_TEST:?}"; do
    case "$bin" in /*) ;; *) echo 'Use absolute executable paths' >&2; exit 1 ;; esac
    test -x "$bin"
done
podman image exists docker.io/library/alpine:3.22
umask 077
TMPDIR=$(mktemp -d "$HOME/.praxis-wire.XXXXXXXX")
export TMPDIR GOWORK=off
trap 'rmdir "$TMPDIR"' EXIT
"$PRAXIS_IDENTITY_TEST" -test.list '^TestGooseMemberContainer$' | grep -qx TestGooseMemberContainer
"$PRAXIS_IDENTITY_TEST" -test.run '^TestGooseMemberContainer$' -test.v -test.timeout 100s
