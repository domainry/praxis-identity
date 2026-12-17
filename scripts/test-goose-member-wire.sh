#!/bin/sh
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root/../praxis-code"
export GOWORK=off GOOSE_DISABLE_KEYRING=1 CARGO_PROFILE_TEST_DEBUG=0
artifacts=$(mktemp)
trap 'rm -f "$artifacts"' EXIT
cargo +1.99.0 test --locked --offline -p goose --no-default-features \
    --features rustls-tls,acp-http,otel --lib --no-run --message-format=json-render-diagnostics -j4 > "$artifacts"
PRAXIS_GOOSE_TEST_BIN=$(python3 - "$artifacts" <<'PY'
import json, sys
with open(sys.argv[1]) as stream:
    binary, = (item["executable"] for item in map(json.loads, stream)
               if item.get("reason") == "compiler-artifact" and item.get("executable")
               and item["target"]["name"] == "goose" and item["profile"]["test"])
print(binary)
PY
)
export PRAXIS_GOOSE_TEST_BIN
"$PRAXIS_GOOSE_TEST_BIN" --exact runtime::identity_wire::fencing_revision_uses_digest_encoding
cd "$root/backend"
go test ./internal/runtimebindings/runtimeidentity -run '^TestGooseMemberIdentityWire$' -count=1 -v
