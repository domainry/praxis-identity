#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_root="$project_root/frontend/src"
backend_root="$project_root/backend"

for forbidden in go.mod go.sum go.work cmd internal runtimeidentity serviceidentity securefile vendor; do
  if [[ -e "$project_root/$forbidden" ]]; then
    echo "root-level $forbidden is forbidden; the service Go module belongs in backend/" >&2
    exit 1
  fi
done

if [[ ! -f "$backend_root/go.mod" || ! -d "$backend_root/cmd/runtime" || ! -d "$backend_root/internal" ]]; then
  echo "one backend Go module with cmd/runtime and internal is required" >&2
  exit 1
fi

if find "$backend_root" -mindepth 1 -maxdepth 1 -type d ! -name cmd ! -name internal -print -quit | grep -q .; then
  echo "backend directories are limited to cmd/ and internal/" >&2
  exit 1
fi

if find "$backend_root/internal" -mindepth 1 -maxdepth 1 -type d \
  ! -name composition ! -name domain ! -name handlers ! -name httpapi ! -name runtimebindings -print -quit | grep -q .; then
  echo "backend/internal directories must use the approved technical-layer roots" >&2
  exit 1
fi

if find "$backend_root" -mindepth 1 \( -name go.mod -o -name go.work -o -name vendor \) \
  ! -path "$backend_root/go.mod" -print -quit | grep -q .; then
  echo "nested Go modules, go.work, and vendor are forbidden" >&2
  exit 1
fi

if rg -n '^[[:space:]]*replace[[:space:](]|github\.com/domainry/praxis-identity/(runtimeidentity|serviceidentity|securefile)' \
  "$backend_root/go.mod" "$backend_root" --glob '*.go' >/dev/null; then
  echo "Identity must consume the released Praxis Identity SDK without replace or legacy service-library imports" >&2
  exit 1
fi

if ! rg -q '^COPY backend/go\.mod backend/go\.sum \./$' "$project_root/deploy/Containerfile" ||
  rg -q '^COPY (go\.mod|go\.sum|cmd|internal|runtimeidentity|serviceidentity)([ /]|$)' "$project_root/deploy/Containerfile"; then
  echo "production Containerfile must build only from backend/" >&2
  exit 1
fi

if [[ ! -f "$source_root/project-client.ts" || -e "$source_root/api.ts" ]]; then
  echo "one public function-oriented project-client.ts is required" >&2
  exit 1
fi

if find "$source_root" -maxdepth 1 -type f -name '*-api.ts' -print -quit | grep -q .; then
  echo "split public API files are forbidden; use project-client.ts" >&2
  exit 1
fi

if rg -n 'from "\./project-client-' "$source_root" --glob '*Page.tsx' >/dev/null; then
  echo "pages must use the public project-client.ts boundary" >&2
  exit 1
fi

if rg -n 'identity\.service_credentials\.|/credentials|ServiceCredential|createCredential|rotateCredential|revokeCredential' \
  "$source_root" --glob '*.{ts,tsx}' --glob '!*.test.ts' --glob '!*.test.tsx' >/dev/null; then
  echo "static service-account bearer credentials are forbidden; use workload-key exchange" >&2
  exit 1
fi

if rg -n 'credential-create|credential-rotate|credential-revoke|/credentials' \
  "$backend_root/internal/httpapi/identitymodule/service_account_alias.go" >/dev/null ||
  ! rg -q 'handler = identityhttp\.WorkloadIdentityOnly\(handler\)' "$backend_root/internal/composition/runtime.go" ||
  ! rg -q 'application-service/token.*application-service/verify.*scim/v2' "$backend_root/internal/httpapi/identitymodule/workload_identity_policy.go"; then
  echo "Identity must block embedded static service credentials and omit their management aliases" >&2
  exit 1
fi

frontend_asset="$backend_root/internal/httpapi/frontendmodule/assets/praxis-identity-module.v0.10.4.js"
if [[ -f "$frontend_asset" ]] && rg -n 'identity\.service_credentials\.|/credentials' "$frontend_asset" >/dev/null; then
  echo "embedded Identity frontend asset still exposes static service credentials" >&2
  exit 1
fi

if rg -n 'export class [A-Za-z0-9_]+Client\b|new [A-Za-z0-9_]+Client\(' "$source_root" --glob '*.{ts,tsx}' >/dev/null; then
  echo "dependency-holding frontend client classes are forbidden" >&2
  exit 1
fi

if rg -n '<(button|input|select|textarea)\b' "$source_root" --glob '*.tsx' --glob '!**/components/**' >/dev/null; then
  echo "raw interactive controls outside shared UI primitives are forbidden" >&2
  exit 1
fi

if rg -n 'font-size:[[:space:]]*(11|10|9|8|7|6|5|4|3|2|1|0)px' "$source_root" --glob '*.css' >/dev/null; then
  echo "visible text below 12px is forbidden" >&2
  exit 1
fi

if rg -n '^[[:space:]]*Method[[:space:]]+string|validManagementSecurityMethod|case "(GET|POST|HEAD|PUT|PATCH|DELETE|OPTIONS)"' \
  "$backend_root/internal/domain/serviceidentity/management_security.go" >/dev/null; then
  echo "management security methods must use the typed ManagementMethod boundary" >&2
  exit 1
fi

if [[ ! -f "$backend_root/internal/httpapi/identitymodule/account_security_alias.go" || ! -f "$source_root/AccountSecurityPage.tsx" ]] ||
  ! rg -q 'root\.Handle\(identityhttp\.AccountSecurityTOTPPath, identityhttp\.AccountSecurityTOTPAlias\(handler\)\)' "$backend_root/internal/composition/runtime.go" ||
  ! rg -q 'path: "/identity/account-security"' "$project_root/frontend/scripts/write-module-manifest.mjs"; then
  echo "Identity-owned account security Source Module boundary is incomplete" >&2
  exit 1
fi
if rg -n 'localStorage|sessionStorage|console\.(log|info|warn|error)|otpauth_url' \
  "$source_root/AccountSecurityPage.tsx" "$source_root/project-client.ts" >/dev/null; then
  echo "account security must not persist, log, or expose the unused OTPAuth URI" >&2
  exit 1
fi
if ! rg -q 'Cookie.*Content-Encoding.*TransferEncoding' "$backend_root/internal/httpapi/identitymodule/account_security_alias.go" ||
  ! rg -q 'hasAccountSecurityIdentitySelector' "$backend_root/internal/httpapi/identitymodule/account_security_alias.go" ||
  ! rg -q 'accountSecurityTOTPResponse' "$backend_root/internal/httpapi/identitymodule/account_security_alias.go"; then
  echo "account security alias must remain Bearer-only, tenant-derived, and response-projected" >&2
  exit 1
fi

monitoring_routes="$backend_root/internal/httpapi/identitymonitoring/routes.go"
if ! rg -q 'snapshotCaller[[:space:]]*=[[:space:]]*"praxis-monitoring"' "$monitoring_routes" ||
  ! rg -q 'metricsCaller[[:space:]]*=[[:space:]]*"praxis-prometheus-scraper"' "$monitoring_routes" ||
  ! rg -q 'authorize\(metricsCaller, metricsGrant' "$monitoring_routes" ||
  ! rg -q 'authorize\(snapshotCaller, snapshotGrant' "$monitoring_routes"; then
  echo "Identity Snapshot and Metrics routes must use separate exact workload callers" >&2
  exit 1
fi

runtime_security_domain="$backend_root/internal/domain/runtimeidentity/security_event.go"
runtime_security_store="$backend_root/internal/runtimebindings/runtimeidentity/sql_store.go"
if [[ ! -f "$runtime_security_domain" ]] ||
  ! rg -q 'type SecurityEvent struct' "$runtime_security_domain" ||
  ! rg -q 'func \(SecurityEvent\) GoString\(\) string' "$runtime_security_domain" ||
  ! rg -q '"resource_kind", "resource_digest"' "$runtime_security_store" ||
  ! rg -q '"audience", "capability", "purpose", "reason"' "$runtime_security_store" ||
  ! rg -q 'func \(binding \*SQLStore\) RecordRuntimeSecurityEvent' "$runtime_security_store"; then
  echo "Runtime identity security events must be typed, redacted, and persisted without raw credentials" >&2
  exit 1
fi
if rg -n 'AccessToken|Secret|FencingToken|RuntimeAccessToken' "$runtime_security_domain" >/dev/null ||
  ! rg -q 'RecordRuntimeSecurityEvent' "$backend_root/internal/handlers/runtimeidentity/commands.go" ||
  ! rg -q 'RecordRuntimeSecurityEvent' "$backend_root/internal/handlers/runtimeidentity/audience_exchange.go" ||
  ! rg -q 'RecordRuntimeSecurityEvent' "$backend_root/internal/handlers/runtimeidentity/tickets.go"; then
  echo "Runtime token issuance must fail closed on redacted audit persistence" >&2
  exit 1
fi

GOWORK=off go run "$project_root/scripts/quality/backend-domain-predicate-gate.go" --project "$project_root/backend"

echo "Praxis Identity architecture gate passed"
