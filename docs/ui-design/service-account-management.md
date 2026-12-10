# Service Account Management

Date: 2026-12-10

## Product boundary

Praxis Identity is the source owner for tenant-scoped service and automation accounts, their status, role assignments, effective access, and credential metadata. The Console only loads this source module. Platform workload keys remain a separate platform-service public-key lifecycle and are not shown as tenant service accounts.

The browser never supplies or receives a tenant identifier. Domainry Identity derives the tenant and data scope from the verified human principal. A service account has no human password or interactive login flow. Credential token material is returned only by create or rotate, held only in the current dialog state, and destroyed when the dialog closes.

## Users and jobs

- Tenant identity administrators discover non-human identities and understand ownership, organization, status, credentials, roles, and effective access.
- Administrators create a single-purpose `service` or `automation` account without creating a human login credential.
- Credential administrators issue a short-lived, exact-audience, exact-grant credential, copy it once, rotate it, or revoke it.
- Authorization administrators assign an allowed role and inspect server-computed effective access.
- Incident responders disable a compromised account after reviewing the server-computed impact.

Success means that an administrator can complete each task without leaving the list context, while the browser cannot widen tenant, account type, audience, grant, role, or credential ownership.

## Research and decisions

Sources were accessed on 2026-12-10.

- Google Cloud, [Best practices for managing service account keys](https://docs.cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys): avoid user-managed keys where possible; treat private keys like passwords; do not embed them in source or binaries; rotate and expire credentials. Praxis therefore makes credentials a secondary action, defaults to a 90-day expiry, shows the token once, and never persists it in browser storage.
- Google Cloud, [Best practices for using service accounts securely](https://docs.cloud.google.com/iam/docs/best-practices-service-accounts): use single-purpose accounts, disable unused accounts before deletion, and prevent impersonation-based privilege escalation. Praxis therefore asks for an explicit account purpose, exposes disable rather than delete, and separates account status, role assignment, and credential lifecycle.
- Microsoft Entra, [Secure service accounts](https://learn.microsoft.com/en-us/entra/architecture/secure-service-accounts): prefer managed identities, then service principals, and do not use normal user accounts as service accounts. Praxis therefore creates only `service` or `automation` identities and does not display an initial password. Managed workload identity is the preferred future path; the current Domainry contract supports managed credentials and must not be presented as password login.
- Microsoft Entra, [Secure application development and deployment](https://learn.microsoft.com/en-us/entra/architecture/secure-best-practices): prefer certificates or workload identities and use client secrets only as an exception. Praxis keeps the existing Domainry credential capability but labels it as a compatibility path, requires explicit expiry, audience, and grants, and keeps Workload Key management separate.

The cited products contain broader cloud IAM and impersonation workflows that Domainry does not currently implement. The UI must not invent federation, JIT activation, managed-identity attachment, or application-grant catalogs that are absent from the source contract.

## Information architecture

The route is `/service-accounts`. It has one primary workspace:

```text
+ Header ------------------------------------------------ [Create account]
| Ownership/security explanation
+ Type tabs: Service | Automation
+ Search ---------------- Status ------------------------- Refresh
+ Server-paginated table ----------------------------------------+
| Account | Organization | Credentials | Status | Updated | ... |
+---------------------------------------------------------------+
                              [Right detail drawer when selected]
                              Identity / status
                              Credentials
                              Role assignments
                              Effective access
```

The list never aggregates `service OR automation` in the browser because the current Domainry search contract supports one exact `account_type` filter per correctly paginated query. Switching type resets the server cursor.

- Create uses a modal dialog with account type, name, identifier/email, organization, and optional owner reference/purpose. It never asks for a password.
- Details use a right drawer. Credentials and role assignments are sections in that drawer, not separate stacked management pages.
- Credential issue, role assignment, and credential secret reveal each use their own modal dialog.
- Disable, rotate, revoke, and enable use an alert dialog with explicit target and impact. Rotate displays the replacement token only after the server succeeds.

## Security contract

- The source-module request broker is fixed to audience `praxis-identity` and `/praxis/management/service-accounts`.
- The Go application adapter forces `account_type` to exactly `service` or `automation`; it rejects tenant, user-owner overrides, unknown JSON fields, duplicate fields, trailing JSON, markup, unsupported status, malformed identifiers, and undeclared nested routes.
- Create forces an active non-human account and strips any unexpected `initial_password`, `token`, `tenant_id`, or downstream `Set-Cookie` before returning a normal account projection.
- Credential list returns metadata only. Create and rotate are the only responses allowed to contain `token`; both are bounded, exact-schema responses with `Cache-Control: no-store` and `Pragma: no-cache`.
- Credential `application_key` must equal the selected account ID. Audiences and grants are structured rows, normalized, deduplicated, bounded, and cannot contain wildcards. The current backend has no browser-safe application grant catalog, so the UI must state that identifiers are exact and must not pretend a free-form value was platform-validated.
- Role choices and effective access come from Identity. The browser never derives capability from role names.
- Disable impact comes from Identity. Disable revokes sessions while preserving business facts; the UI does not estimate this locally.

## Responsive behavior

- At desktop width, use the compact TanStack table and a right drawer no wider than the readable content boundary.
- Below the module breakpoint, replace table rows with tappable cards containing name, type, organization, credential health, and status. The detail drawer becomes a full-width overlay.
- Dialog actions remain visible without horizontal scrolling. Credential grants become vertically stacked resource/action rows.
- Secret text wraps in a dedicated reveal surface; copy is an explicit button with an accessible status message. The token is never placed in a URL or element attribute.

## State matrix

| State | List | Drawer/dialog behavior | Recovery |
| --- | --- | --- | --- |
| Loading | skeleton/quiet progress | actions disabled | request can be aborted by navigation |
| Empty | type-specific explanation | create remains available if authorized | create or switch type/filter |
| No permission | no broker request | capability-specific actions hidden/disabled | request access outside this UI |
| Search/filter no result | filtered empty state | no stale drawer | clear filters |
| Service error/timeout | stable error code only | input preserved | retry |
| Invalid field | no mutation | field-level message, focus first invalid field | correct input |
| Cross-tenant/not found | no disclosure whether another tenant owns ID | drawer closes | refresh current tenant page |
| Conflict/stale state | no optimistic overwrite | explain current state changed | reload detail and retry |
| Create success | refresh first page and select account | no password reveal | manage roles or credentials |
| Credential success | metadata refresh | one-time token dialog, no-store | copy once, then close |
| Credential dialog closed | unchanged | token removed from React state | rotate again if lost |
| Expired/revoked credential | visible as metadata | rotate/revoke disabled as appropriate | issue replacement |
| Disable preparation | selected row remains | server impact loading | cancel or retry |
| Disable success | refresh list/detail | credentials/sessions treated unusable | explicitly re-enable account; old access is not silently restored |

## Design review gate

- Product goal: one workspace, task-first operations, no duplicate Console implementation.
- Interaction: list + drawer + dialogs; no inline create form or vertically stacked admin pages.
- Visual hierarchy: existing Praxis semantic tokens, thin borders, compact table, no heavy shadows.
- Accessibility: semantic labels, keyboard-operable tabs/table actions/dialogs, focus return, live copy status, no color-only status.
- Internationalization: separate `en-US`, `zh-CN`, and `ja-JP` locale files; no backend-translated UI copy.
- Security: least disclosure, exact tenant-derived scope, one-time secret, explicit expiry/rotation/revocation, dangerous-action confirmation.

Implementation may begin only while all of these statements remain true. Any backend-contract mismatch must return this feature to design instead of being worked around in the browser.
