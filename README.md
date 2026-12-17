# Praxis Identity

Praxis Identity is the product deployment of Domainry Identity plus the
Praxis-owned Service and Runtime Principal boundaries.

Domainry Identity remains the source owner for Human principals, tenants,
organizations, memberships, roles, sessions, SSO, human-managed service
account metadata, and authorization revisions. This repository does not copy
those tables or reimplement those flows. Praxis additionally owns platform
workload keys because Control, Relay, Gateway, and other non-human services
must not authenticate to Praxis internal APIs with replayable global static
Bearer tokens.

The Praxis extension owns the following capabilities.

- OAuth authorization code exchange for registered applications using the existing Identity session
- tenant-bound platform Workload Key registrations containing an Ed25519
  public key, exact API audience, exact resource/action grants, status, expiry,
  and authorization revision;
- one-time, signed Workload Key exchange requests and maximum five-minute
  Service Principal tokens; the exchange binds tenant, application, key,
  audience, grants, nonce, and issued time, and persists the nonce exactly once;
- one-time Runtime bootstrap credentials issued to an exact tenant, user,
  runtime, node, image digest, fencing token, audience, and Identity-resolved
  authorization snapshot;
- binding a Runtime-generated Ed25519 public key to that bootstrap;
- short-lived, EdDSA-signed Runtime Principal tokens with a `cnf.jkt` key
  thumbprint, Authorization Revision, capability-specific Data Scope, subject
  organization scopes, and Runtime-key proof assurance.

Runtime Principal responses use token type `DPoP`, not `Bearer`. A resource
service must verify a fresh request proof against `cnf.jkt`; signature-only JWT
validation is insufficient. The short-lived connection ticket is a separate,
route-bound PoP artifact and does not replace the Runtime Principal on
business data-plane requests; its `cnf.jkt` must match the Ed25519 DPoP proof
presented to the exact consumer method and public URI.

Go resource services consume Runtime Principals through the released
`github.com/domainry/praxis-identity-sdk/runtimeidentity` package. The verifier implements
the RFC 9449 protected-resource checks for the exact Praxis profile: the
`Authorization: DPoP` scheme, one DPoP proof, Ed25519 signature, `ath`, `htm`,
canonical `htu`, bounded `iat`, unique `jti`, `cnf.jkt`, exact token type,
Issuer, Audience, Capability, Authorization Revision, and Data Scope. Proof
replay is consumed atomically through an injected `ReplayStore`; replay-store
failure or capacity exhaustion fails closed. The in-memory implementation is
only suitable for one resource-server process. Replicated deployments must
inject a shared atomic implementation so a proof cannot be replayed against a
second replica. The canonical public origin is configuration, never the
request Host or Forwarded headers, and plaintext origins are accepted only for
loopback development.

The Runtime access token contains a one-way `fencing_revision`, not the raw
Control fencing token. Identity keeps the raw value only in its lifecycle
state and compares its derived revision during introspection. The raw fencing
token is not returned by exchange, JWT verification, or introspection and is
not available to resource handlers or model-facing code.

Capabilities in the Control request are requests, never authorization facts.
Praxis resolves the target user's current Domainry Identity `AccessBundle`,
requires every requested capability, and carries only data scopes that can be
represented without weakening the source policy. Deny guardrails, conditional
predicates, missing scopes, cross-tenant subjects, and stale authorization
snapshots fail closed. Runtime Principal introspection re-resolves the current
snapshot so role or scope changes invalidate an older Runtime token.

The internal bootstrap, introspection, revocation, and ticket APIs accept only
short-lived Praxis Service Principal tokens with the exact
`praxis-identity` audience and route grant. A Service token is obtained through
`POST /praxis/public/service-principals/exchange`; a Runtime token is obtained
through `POST /praxis/public/runtime-principals/exchange`. Neither public
exchange route enables browser CORS. Runtime exchange is authorized only by
the one-time bootstrap secret plus proof of possession of the Runtime private
key.

Praxis Identity exposes source-owned operational facts on the existing HTTP
port at `GET /metrics`, `GET /internal/monitoring/v2/descriptor`, and
`GET /internal/monitoring/v2/snapshot`. Snapshot and Descriptor accept only a
short-lived `praxis-monitoring` Service Principal with the exact
`monitoring.snapshot/read` Grant. Metrics accepts only the separate
`praxis-prometheus-scraper` Workload with the exact `monitoring.metrics/read`
Grant. Both identities are fixed to the `praxis-identity` audience and the
configured platform Tenant; neither caller can use the other route. Browser
context, forwarded identity, caller-selected Tenant/User headers, DPoP, query
parameters, request bodies, ambiguous Bearer headers, and CORS are rejected.

The observation host wraps Domainry Identity's released source-owned
Monitoring Provider instead of reading or duplicating its private database.
Praxis adds only bounded five-minute HTTP outcome counts for authentication,
federated authentication, and token exchange, the configured maximum Service
Principal revocation window, the loaded verification-key count, and SSO
availability. The recorder stores only a closed operation kind, timestamp,
success flag, and security-failure flag in an 8192-event ring. It never stores
Tenant/User/Provider IDs, paths, headers, bodies, prompts, authorization
material, tokens, signing keys, key paths, or raw dependency errors. A
configured SSO provider with no observed request remains `unknown`; configuration
alone is never reported as healthy.

Identity metrics are installation-level facts by design: Domainry Identity's
released provider publishes process-wide session, lockout, rate-limit,
database-pool, permission-publication, and dependency state without Tenant or
User labels, while the Praxis recorder aggregates only closed request outcomes.
Tenant-specific operational detail remains available only through authorized
Owner detail and is never encoded into Prometheus labels or metric text.

The composition root owns one database pool and lends the same handle to the
embedded Domainry Identity module and the Praxis Runtime Identity binding.
Supported drivers are `sqlite`, `postgres`, `mysql`, and explicit `tidb`.
TiDB uses the MySQL wire protocol but has its own pessimistic,
repeatable-read transaction profile and server identity check; it cannot be
configured as MySQL or disable isolation checks. Local development uses a dedicated PostgreSQL database:

```text
DATABASE_DRIVER=postgres
DATABASE_DSN=postgres://praxis_identity:<percent-encoded-password>@127.0.0.1:5432/praxis_identity?sslmode=disable
AUTH_DEFAULT_PASSWORD=Domainry!123
AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED=false
PRAXIS_RUNTIME_SIGNING_KEY_FILE=/run/praxis-identity/runtime-current.key
PRAXIS_RUNTIME_PREVIOUS_PUBLIC_KEY_FILES=/etc/praxis-identity/runtime-previous.pub
PRAXIS_SERVICE_TOKEN_TTL=5m
PRAXIS_DELEGATED_ACCESS_TOKEN_TTL=60s
PRAXIS_SERVICE_WORKLOADS_FILE=/etc/praxis-identity/service-workloads.json
PRAXIS_CONTROL_SERVICE_ENDPOINT=http://127.0.0.1:31900
PRAXIS_IDENTITY_CONTROL_WORKLOAD_KEY_ID=praxis-identity-control-v1
PRAXIS_IDENTITY_CONTROL_WORKLOAD_PRIVATE_KEY_FILE=/run/praxis-identity/control-workload.key
PRAXIS_IDENTITY_MANAGEMENT_ORIGINS=https://console.example.com
```

`PRAXIS_SERVICE_WORKLOADS_FILE` is deployment bootstrap metadata, not a secret:
it contains only Tenant/Application/Subject/Key IDs, Ed25519 public keys, exact
Audience/Grant pairs, and optional expiry. It must be a regular non-symlinked
file that is not group/world writable and whose parent directory cannot be
modified by group/other users. Re-reading the same registration is
idempotent; changing an existing key or expanding its grants fails closed, so
a restart cannot silently reactivate or escalate a workload. Private Workload
Keys remain in the owning service's Secret/KMS boundary and never enter Praxis
Identity configuration, database, logs, or responses.

Praxis Identity is itself a platform workload when it verifies Workspace
ownership with Praxis Control. Its dedicated Control Workload private key is
mounted only into the Identity process through
`PRAXIS_IDENTITY_CONTROL_WORKLOAD_PRIVATE_KEY_FILE`; it is distinct from the
Identity token-signing key, never stored in the database, never returned to a
browser, and corresponds to a `praxis-identity` public Workload Key whose only
permission is `praxis-control / resource_delegation_workspace.verify`.

Tenant administrators manage the public-key lifecycle through the Human
Identity protected endpoints below:

- `GET /api/identity-management/v1/service-workload-keys` lists only keys belonging to
  the authenticated Principal tenant and returns a public-key thumbprint, not
  the public key or Tenant ID;
- `POST /api/identity-management/v1/service-workload-keys` registers a rotated public
  key by copying the immutable Subject, Audience, and Grants from an existing
  Active key in the same Tenant and Application;
- `POST /api/identity-management/v1/service-workload-keys/{applicationKey}/{keyID}/revoke`
  revokes one key in that same authenticated Tenant.

The rotation request cannot submit Tenant ID, Subject ID, Audience, or Grants.
Initial service authorization therefore remains a reviewed deployment action;
the browser management API can rotate a key but cannot create a new service
policy or expand an existing one. Mutations require an exact Human Permission,
online reauthorization, an idempotency key, an operation reason, and explicit
confirmation. Reason and confirmation are fields in the strict JSON command,
not ambient custom headers: the shared management contract declares Reason as
`PlainText`, Confirmation as a closed `Enum`, identifiers as `OpaqueID`, and
the Ed25519 public-key encoding as `Code`. The idempotency receipt is committed
in the same database transaction as the mutation and binds Tenant, actor,
operation, target, and a canonical request digest; only a domain-separated
SHA-256 digest of the caller key is stored. Same-key request changes conflict
instead of executing.

Management CORS is restricted to exact configured origins from
`PRAXIS_IDENTITY_MANAGEMENT_ORIGINS` plus the configured issuer origin. The
three Praxis-owned Workload Key routes are fail-closed registrations executed
by the published `github.com/domainry/praxis-protocol/go/v9 v9.3.0`
`managementhttp` package. The API is Bearer-only, emits no credentialed CORS,
rejects folded Authorization, ambient Cookie, unknown preflight paths, unknown
or duplicate JSON fields, trailing JSON, undeclared strings, and markup in
stored operation reasons. Tenant scope always comes from the verified Human
Principal, never a request body, query parameter, or browser-selected header.
After Human authentication, every route consumes a database-time fixed-window
bucket keyed by `tenant + user + endpoint policy`; limiter storage failure fails
closed. Transport and content rejections are written to a separate low-sensitive
security-event table containing only a random event ID, optional Principal facts,
Policy, Method, stable reason, Origin digest, and time. It never stores the token,
Cookie, body, public key, operation reason, or idempotency key.
Service Principal exchange, Runtime Principal, JWKS, browser authentication,
Remote SDK and SCIM remain separate protocol data planes and do not enter the
browser management content/XSS policy.

Praxis Identity owns the Workload Key, Organization, and Human Member
management frontend source and publishes its approved ES module from the same
process and port:

- `GET /praxis/modules/praxis-identity/0.4.0/module.json` returns the no-store Source Owner module
  descriptor;
- `GET /praxis/modules/praxis-identity/0.4.0/praxis-identity-module.v0.4.0.js` returns the
  immutable ES module with exact JavaScript MIME and an SHA-256 ETag.

The frontend is React/TypeScript with project-owned Shadcn/Radix primitives,
Tailwind CSS compiled into module-scoped semantic classes with Preflight
disabled, TanStack Table, and separate typed `en-US`, `zh-CN`, and
`ja-JP` catalogs. It renders inside the Console shell and receives only a
locale, capability checks, and a Fetch Broker restricted to the
`praxis-identity` API audience; it does not read browser storage, cookies, or
tokens. Rotation uses a Dialog, details use a right Drawer, and revocation uses
an AlertDialog. The browser can submit only the replacement Key ID, raw
Ed25519 public key, optional expiry, and operation reason. PEM/OpenSSH private
key documents are rejected, but a raw 32-byte private seed cannot be
distinguished from a raw 32-byte public key in a browser; operators must export
the public key at the workload/HSM boundary. The build generates
the descriptor and the Go server rejects a digest, integrity, audience,
capability, entry, or asset mismatch before serving traffic.

Human Member management uses a server-paginated, Data-Scope-aware search that
the Go application adapter always narrows to `account_type=human`. Invitations
are the primary creation flow and never return a password. Direct creation is a
secondary flow whose initial password exists only in the open browser dialog;
closing it clears the module state. Member details use a right Drawer, while
disable, enable, and invitation resend use explicit confirmation dialogs. The
adapter rejects tenant selectors, service-account confusion, unknown or
duplicate JSON members, markup, trailing JSON, malformed queries, action
bodies, and unowned nested Identity routes before forwarding to Domainry
Identity's Principal, Permission, and Data Scope enforcement.

The seeded login is `admin@example.com`; local development must keep
`must_change_password=false`. Production validation in Domainry Identity
continues to reject default credentials and disabled initial rotation. The
application uses the released `domainry-identity/module` package directly and
does not require a local source replacement, `go.work`, or vendored framework
source.

Runtime signing-key rotation uses one active private-key file and zero or more
previous public-key files. New tokens are always signed by the active key; all
trusted keys are published in JWKS and accepted for verification. Removing a
previous public-key path from configuration explicitly revokes that key after
restart. Private key values are never accepted from environment variables, and
the active key file must be a regular, non-symlinked file without group or
other-user permissions. Workload private keys, Service/Runtime signing keys,
JWKS trust bundles, previous verification keys, and deployment workload files
all use the same secure file boundary: Unix opens with `O_NOFOLLOW|O_CLOEXEC`,
Windows opens the reparse point itself, the parent directory is checked, and
file identity, permissions, and size must remain stable before and after the
bounded read.

The shared trust set is published at
`GET /praxis/.well-known/jwks.json`. Runtime and Service tokens use different
JWT `typ`, `principal_type`, assurance, and claims even though they share the
same rotated trust root; a verifier must validate the expected type, issuer,
audience, expiry, authorization revision, and exact grant rather than merely
checking the signature.

Go services will consume Service Principal tokens through
`github.com/domainry/praxis-identity-sdk/serviceidentity`. The package is implemented
in this repository but has not been published as a Go module version yet, so
other repositories must not import it through `replace`, a local path, vendor,
or copied source. The package owns
strict EdDSA/JWT parsing, exact Audience + Resource/Action validation, short TTL
and Workload-Key assurance checks, safe JWKS Trust Bundle loading/reload, exact
Bearer header handling, stable non-reflective errors, and request-context
Principal propagation. Service handlers must still derive Tenant/Data Scope
from the verified Principal and compare it with the target resource; request
body or query `tenant_id` can never expand Principal scope. Internal data
planes do not emit CORS headers.

The internal connection-ticket endpoint accepts an active Runtime Principal,
not caller-supplied tenant or user facts. It issues a maximum two-minute
Ed25519 ticket bound to tenant, user, runtime, node, route, authorized party,
purpose, audience, the current Authorization Revision, and the caller-supplied
holder-key thumbprint selected by the authorized Control service. Relay Node Tunnel,
Relay Client Proxy, and Control Runtime purposes are mutually exclusive. The
only ticket audiences
are `praxis-control` and `praxis-relay`; adding a consumer is a code-reviewed
trust-boundary change rather than a request parameter.


## OAuth applications

See [自建系统 OAuth 接入指南](docs/oauth-apps.md) and the [local Python example](examples/oauth_login.py).
Set `PRAXIS_IDENTITY_OAUTH_ORIGIN` to a trusted Console origin. Tenant administrators with
`auth.providers.setup` can register clients in Single Sign-On → OAuth apps.
The optional clients file supplies deployment-managed applications.

## Grafana login

The Identity HTTP server mounts the OAuth endpoints on its existing listener when
`PRAXIS_IDENTITY_OAUTH_CLIENTS_FILE` and `PRAXIS_IDENTITY_OAUTH_ORIGIN` are set.
The origin must match a trusted Console origin in `PRAXIS_IDENTITY_MANAGEMENT_ORIGINS`.
Leave both OAuth settings unset to disable the endpoints. The local deployment
prepares a restricted JSON registry keyed by client ID with fields `secret`,
`redirect_uri`, `tenant` and `permission`.

Grafana uses Generic OAuth with S256 PKCE and the scopes `profile email`.
The browser opens `/oauth2/authorize`. Console obtains an Identity-scoped
credential and submits it to `/oauth2/approve`. Identity checks the current
session, tenant and permission. Grafana exchanges the code at `/oauth2/token`
and requests `/oauth2/userinfo`. All replicas must share the same PostgreSQL database,
Console origin and client registry. The `praxis_identity_oauth_grants` table holds
one row per login. Each transition atomically replaces the credential digest,
payload and expiration. Only the SHA-256 digest of a credential is stored.
Pending requests expire after five minutes, codes after one minute and profile
tokens after two minutes. Reads and transitions enforce expiry using database time.
Each instance purges expired rows at startup and once a minute. No sticky
sessions are required for these four endpoints.

Run `go test ./internal/httpapi/oauth` from backend with
`PRAXIS_IDENTITY_OAUTH_TEST_DSN` set to a PostgreSQL test URL. The integration
test creates and removes an isolated schema and uses two separate pools.
