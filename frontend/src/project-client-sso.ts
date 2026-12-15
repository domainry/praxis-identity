import { ApiFailure, responseJSON } from "./project-client-transport";
import { identityAudience, type PraxisIdentityHost } from "./contracts";

export const ssoPermissions = {
  providers: "auth.providers.manage_list",
  setup: "auth.providers.setup",
  setupCheck: "auth.providers.setup_check",
  policyRead: "identity.login_policy.get",
  policyWrite: "identity.login_policy.publish",
  domainsRead: "identity.enterprise_domains.list",
  domainsCreate: "identity.enterprise_domains.create",
  domainsVerify: "identity.enterprise_domains.verify",
} as const;

export type SSOProviderType = "oidc" | "saml" | "ldap";

export interface EnterpriseProviderPreset {
  key: string;
  label: string;
  type: SSOProviderType;
  issuer: string;
  authorizationURL: string;
  tokenURL: string;
  userInfoURL: string;
  scope: string;
}

export const enterpriseSSOPresets: readonly EnterpriseProviderPreset[] = [
  {
    key: "feishu",
    label: "飞书 / Feishu",
    type: "oidc",
    issuer: "https://passport.feishu.cn",
    authorizationURL: "https://accounts.feishu.cn/open-apis/authen/v1/authorize",
    tokenURL: "https://open.feishu.cn/open-apis/authen/v2/oauth/token",
    userInfoURL: "https://open.feishu.cn/open-apis/authen/v1/user_info",
    scope: "openid profile email",
  },
  {
    key: "dingtalk",
    label: "钉钉 / DingTalk",
    type: "oidc",
    issuer: "https://login.dingtalk.com",
    authorizationURL: "https://login.dingtalk.com/oauth2/auth",
    tokenURL: "https://api.dingtalk.com/v1.0/oauth2/userAccessToken",
    userInfoURL: "https://api.dingtalk.com/v1.0/contact/users/me",
    scope: "openid corpid",
  },
  {
    key: "wecom",
    label: "企业微信 / WeCom",
    type: "oidc",
    issuer: "https://login.work.weixin.qq.com",
    authorizationURL: "https://login.work.weixin.qq.com/wwlogin/sso/login",
    tokenURL: "https://qyapi.weixin.qq.com/cgi-bin/gettoken",
    userInfoURL: "https://qyapi.weixin.qq.com/cgi-bin/auth/getuserinfo",
    scope: "openid profile",
  },
  {
    key: "ldap",
    label: "企业目录 / LDAP",
    type: "ldap",
    issuer: "ldaps://ldap.corp.example:636",
    authorizationURL: "ldaps://ldap.corp.example:636",
    tokenURL: "",
    userInfoURL: "",
    scope: "uid cn mail memberOf",
  },
];

export interface SSORoleMapping {
  claim: string;
  match: string;
  roleKey: string;
}

export interface SSOProvider {
  key: string;
  label: string;
  type: SSOProviderType;
  enabled: boolean;
  issuer: string;
  authorizationURL: string;
  tokenURL: string;
  userInfoURL: string;
  clientID: string;
  secretConfigured: boolean;
  redirectURL: string;
  scope: string;
  autoCreateUsers: boolean;
  defaultRoleKey: string;
  roleMappings: SSORoleMapping[];
  configuredFrom: string;
  revision: number;
  updatedAt?: string;
}

export interface SSOProviderInput {
  key: string;
  label: string;
  type: SSOProviderType;
  issuer: string;
  authorizationURL: string;
  tokenURL?: string;
  userInfoURL?: string;
  clientID: string;
  secret?: string;
  redirectURL: string;
  scope?: string;
  autoCreateUsers: boolean;
  defaultRoleKey?: string;
  roleMappings: SSORoleMapping[];
  revision: number;
}

export interface SSOProviderCheck {
  provider: string;
  status: string;
  enabled: boolean;
  checks: Array<{ key: string; ok: boolean; label: string }>;
  nextSteps: string[];
}

export interface SSOLoginPolicy {
  localPasswordEnabled: boolean;
  requireMFAWhenEnrolled: boolean;
  revision: number;
  updatedBy?: string;
  updatedAt?: string;
}

export interface SSOEnterpriseDomain {
  domainId: string;
  domain: string;
  status: "pending" | "verified" | "expired";
  dnsRecordName: string;
  dnsRecordValue: string;
  challengeExpiresAt?: string;
  verifiedAt?: string;
  verifiedUntil?: string;
  revision: number;
  updatedAt: string;
}

const basePath = "/api/identity-management/v1/sso";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const providerKey = /^[a-z][a-z0-9_-]{1,63}$/;
const providerAllowedKeys = new Set([
  "key", "label", "type", "adapter", "enabled", "issuer", "auth_url", "token_url", "userinfo_url", "client_id", "redirect_url", "scope",
  "auto_create_users", "default_role_key", "role_mappings", "client_secret_configured", "verification_key_configured", "configured_from", "revision", "updated_at",
  "priority", "market", "markets", "channels", "selected_market", "allowed_purposes", "otp_provider", "connection_key", "ldap_url", "ldap_start_tls",
  "ldap_bind_dn", "ldap_users_dn", "ldap_user_search_filter", "ldap_username_attribute", "ldap_uuid_attribute", "ldap_email_attribute",
  "ldap_first_name_attribute", "ldap_last_name_attribute", "ldap_bind_password_configured", "ldap_ca_certificate_configured",
]);

export function ssoClient(host: PraxisIdentityHost) {
  const request = (path: string, init: RequestInit): Promise<Response> => host.request({ audience: identityAudience, path, init });
  return {
  async providers(signal?: AbortSignal): Promise<SSOProvider[]> {
    const response = await request(`${basePath}/providers`, { method: "GET", headers: { Accept: "application/json" }, signal });
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 100) invalidResponse();
    return value.map(parseProvider).filter((item) => item.type === "oidc" || item.type === "saml" || item.type === "ldap");
  },

  async providerCheck(key: string, signal?: AbortSignal): Promise<SSOProviderCheck> {
    assertProviderKey(key);
    const response = await request(`${basePath}/providers/${encodeURIComponent(key)}/setup-check`, { method: "GET", headers: { Accept: "application/json" }, signal });
    return parseProviderCheck(await responseJSON(response, 128 * 1024));
  },

  async saveProvider(input: SSOProviderInput): Promise<{ provider: SSOProvider; check: SSOProviderCheck }> {
    assertProviderKey(input.key);
    const response = await request(`${basePath}/providers/${encodeURIComponent(input.key)}`, {
      method: "PUT",
      headers: mutationHeaders(),
      body: JSON.stringify({
        expected_revision: input.revision,
        label: input.label.trim(), type: input.type, issuer: input.issuer.trim(), auth_url: input.authorizationURL.trim(),
        ...(input.type === "oidc" ? { token_url: input.tokenURL?.trim() ?? "", userinfo_url: input.userInfoURL?.trim() ?? "", scope: input.scope?.trim() ?? "" } : {}),
        client_id: input.clientID.trim(), ...(input.secret ? { client_secret: input.secret } : {}), redirect_url: input.redirectURL,
        auto_create_users: input.autoCreateUsers, default_role_key: input.defaultRoleKey?.trim() ?? "",
        role_mappings: input.roleMappings.map((mapping) => ({ claim: mapping.claim.trim(), match: mapping.match.trim(), role_key: mapping.roleKey.trim() })),
      }),
    });
    const value = await responseJSON(response, 512 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["provider", "setup_check", "effective"]) || value.effective !== true) invalidResponse();
    return { provider: parseProvider(value.provider), check: parseProviderCheck(value.setup_check) };
  },

  async loginPolicy(signal?: AbortSignal): Promise<SSOLoginPolicy> {
    const response = await request(`${basePath}/login-policy`, { method: "GET", headers: { Accept: "application/json" }, signal });
    return parseLoginPolicy(await responseJSON(response, 64 * 1024));
  },

  async saveLoginPolicy(input: SSOLoginPolicy): Promise<SSOLoginPolicy> {
    const response = await request(`${basePath}/login-policy`, {
      method: "PUT", headers: mutationHeaders(), body: JSON.stringify({
        local_password_enabled: input.localPasswordEnabled,
        require_mfa_when_enrolled: input.requireMFAWhenEnrolled,
        expected_revision: input.revision,
      }),
    });
    return parseLoginPolicy(await responseJSON(response, 64 * 1024));
  },

  async domains(signal?: AbortSignal): Promise<SSOEnterpriseDomain[]> {
    const response = await request(`${basePath}/domains`, { method: "GET", headers: { Accept: "application/json" }, signal });
    const value = await responseJSON(response, 256 * 1024);
    if (!Array.isArray(value) || value.length > 1_000) invalidResponse();
    return value.map(parseEnterpriseDomain);
  },

  async createDomain(domain: string): Promise<SSOEnterpriseDomain> {
    const response = await request(`${basePath}/domains`, { method: "POST", headers: mutationHeaders(), body: JSON.stringify({ domain: domain.trim() }) });
    return parseEnterpriseDomain(await responseJSON(response, 64 * 1024));
  },

  async verifyDomain(domainId: string, expectedRevision: number): Promise<SSOEnterpriseDomain> {
    if (!identifier.test(domainId)) throw new ApiFailure(400, "invalid_request");
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1) throw new ApiFailure(400, "invalid_request");
    const response = await request(`${basePath}/domains/${encodeURIComponent(domainId)}/verify`, {
      method: "POST", headers: mutationHeaders(), body: JSON.stringify({ expected_revision: expectedRevision }),
    });
    return parseEnterpriseDomain(await responseJSON(response, 64 * 1024));
  },
  };
}

export function parseProvider(value: unknown): SSOProvider {
  if (!isRecord(value) || !Object.keys(value).every((key) => providerAllowedKeys.has(key)) || !providerKey.test(String(value.key ?? "")) ||
      !plainText(value.label, 1, 120) || (value.type !== "oidc" && value.type !== "saml" && value.type !== "ldap") || typeof value.enabled !== "boolean" ||
      (value.client_secret_configured !== undefined && typeof value.client_secret_configured !== "boolean") ||
      !nonNegativeInteger(value.revision) ||
      (value.auto_create_users !== undefined && typeof value.auto_create_users !== "boolean") ||
      (value.role_mappings !== undefined && (!Array.isArray(value.role_mappings) || value.role_mappings.length > 64))) invalidResponse();
  const mappings = Array.isArray(value.role_mappings) ? value.role_mappings.map(parseRoleMapping) : [];
  return {
    key: value.key as string, label: value.label, type: value.type, enabled: value.enabled,
    issuer: optionalText(value.issuer, 2_048), authorizationURL: optionalText(value.auth_url, 2_048), tokenURL: optionalText(value.token_url, 2_048),
    userInfoURL: optionalText(value.userinfo_url, 2_048), clientID: optionalText(value.client_id, 512), secretConfigured: value.client_secret_configured === true,
    redirectURL: optionalText(value.redirect_url, 2_048), scope: optionalText(value.scope, 4_096), autoCreateUsers: value.auto_create_users === true,
    defaultRoleKey: optionalIdentifier(value.default_role_key), roleMappings: mappings, configuredFrom: optionalText(value.configured_from, 64),
    revision: value.revision,
    ...(typeof value.updated_at === "string" ? { updatedAt: boundedText(value.updated_at, 1, 128) } : {}),
  };
}

export function parseProviderCheck(value: unknown): SSOProviderCheck {
  const allowed = new Set(["provider", "label", "type", "enabled", "client_id", "client_secret_configured", "auto_create_users", "default_role_key", "configured_from", "updated_at", "checks", "can_auto_fetch", "next_steps", "redirect_url", "scope", "status", "remote_check", "ldap_url", "ldap_start_tls", "ldap_bind_dn", "ldap_bind_password_configured", "ldap_users_dn", "ldap_user_search_filter", "ldap_username_attribute", "ldap_uuid_attribute", "ldap_email_attribute", "ldap_first_name_attribute", "ldap_last_name_attribute", "ldap_ca_certificate_configured"]);
  if (!isRecord(value) || !Object.keys(value).every((key) => allowed.has(key)) || !providerKey.test(String(value.provider ?? "")) ||
      typeof value.enabled !== "boolean" || !plainText(value.status, 1, 128) || !Array.isArray(value.checks) || value.checks.length > 64 ||
      !Array.isArray(value.next_steps) || value.next_steps.length > 64) invalidResponse();
  return { provider: value.provider as string, status: value.status, enabled: value.enabled, checks: value.checks.map(parseCheck), nextSteps: value.next_steps.map((item) => boundedText(item, 1, 256)) };
}

export function parseLoginPolicy(value: unknown): SSOLoginPolicy {
  if (!isRecord(value) || !Object.keys(value).every((key) => ["local_password_enabled", "require_mfa_when_enrolled", "revision", "updated_by", "created_at", "updated_at"].includes(key)) ||
      typeof value.local_password_enabled !== "boolean" || typeof value.require_mfa_when_enrolled !== "boolean" || !nonNegativeInteger(value.revision)) invalidResponse();
  return { localPasswordEnabled: value.local_password_enabled, requireMFAWhenEnrolled: value.require_mfa_when_enrolled, revision: value.revision,
    ...(typeof value.updated_by === "string" ? { updatedBy: boundedText(value.updated_by, 1, 128) } : {}), ...(typeof value.updated_at === "string" ? { updatedAt: boundedText(value.updated_at, 1, 128) } : {}) };
}

export function parseEnterpriseDomain(value: unknown): SSOEnterpriseDomain {
  const allowed = ["domain_id", "domain", "status", "dns_record_name", "dns_record_value", "challenge_expires_at", "verified_at", "verified_until", "revision", "created_by", "updated_by", "created_at", "updated_at"];
  if (!isRecord(value) || !Object.keys(value).every((key) => allowed.includes(key)) || !identifier.test(String(value.domain_id ?? "")) ||
      !plainText(value.domain, 3, 253) || !["pending", "verified", "expired"].includes(String(value.status)) ||
      !plainText(value.dns_record_name, 1, 512) || !plainText(value.dns_record_value, 1, 2_048) || !nonNegativeInteger(value.revision) ||
      !plainText(value.updated_at, 1, 128)) invalidResponse();
  return { domainId: value.domain_id as string, domain: value.domain, status: value.status as SSOEnterpriseDomain["status"],
    dnsRecordName: value.dns_record_name, dnsRecordValue: value.dns_record_value, revision: value.revision, updatedAt: value.updated_at,
    ...(typeof value.challenge_expires_at === "string" ? { challengeExpiresAt: boundedText(value.challenge_expires_at, 1, 128) } : {}),
    ...(typeof value.verified_at === "string" ? { verifiedAt: boundedText(value.verified_at, 1, 128) } : {}),
    ...(typeof value.verified_until === "string" ? { verifiedUntil: boundedText(value.verified_until, 1, 128) } : {}) };
}

function parseRoleMapping(value: unknown): SSORoleMapping {
  if (!isRecord(value) || !exactKeys(value, ["claim", "match", "role_key"]) || !plainText(value.claim, 1, 512) || !plainText(value.match, 1, 512) || !identifier.test(String(value.role_key ?? ""))) invalidResponse();
  return { claim: value.claim, match: value.match, roleKey: value.role_key as string };
}

function parseCheck(value: unknown): { key: string; ok: boolean; label: string } {
  if (!isRecord(value) || !exactKeys(value, ["key", "ok", "label"]) || !plainText(value.key, 1, 128) || typeof value.ok !== "boolean" || !plainText(value.label, 1, 256)) invalidResponse();
  return { key: value.key, ok: value.ok, label: value.label };
}

function mutationHeaders(): Headers { return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": `praxis-identity_sso_${crypto.randomUUID()}` }); }
function assertProviderKey(value: string): void { if (!providerKey.test(value)) throw new ApiFailure(400, "invalid_request"); }
function optionalIdentifier(value: unknown): string {
  if (value === undefined || value === "") return "";
  if (typeof value !== "string" || !identifier.test(value)) invalidResponse();
  return value;
}
function optionalText(value: unknown, maximum: number): string { return value === undefined ? "" : boundedText(value, 0, maximum); }
function boundedText(value: unknown, minimum: number, maximum: number): string { if (typeof value !== "string" || value.length < minimum || value.length > maximum || /[\u0000\r\n<>]/.test(value)) invalidResponse(); return value; }
function plainText(value: unknown, minimum: number, maximum: number): value is string { return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value); }
function nonNegativeInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= 0; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { const keys = Object.keys(value); return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key)); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
