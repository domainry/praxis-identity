import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "../backend/internal/httpapi/frontendmodule/assets");
const { version } = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const entry = `praxis-identity-module.v${version}.js`;
const moduleBasePath = `/praxis/modules/praxis-identity/${version}`;
const assetPath = resolve(output, entry);
const generated = (await readFile(assetPath)).toString("utf8");
const registeredVersion = new RegExp(`moduleKey:\\s*"praxis-identity",\\s*ownerService:\\s*"praxis-identity",\\s*version:\\s*${JSON.stringify(version).replaceAll(".", "\\.")}`);
if (!registeredVersion.test(generated)) throw new Error("Identity module registration does not match the package version");
const source = generated.replace(/[\t ]+$/gm, "");
if (source !== generated) await writeFile(assetPath, source, { mode: 0o644 });
const bytes = Buffer.from(source, "utf8");
for (const forbidden of [
  "process.env.NODE_ENV",
  "sourceMappingURL=",
  "BEGIN PRIVATE KEY",
  "Authorization: Bearer",
  "identity.service_credentials.",
  "/credentials",
  "@layer base{",
  ":root,:host{",
  "*,:after,:before,::backdrop",
  "button,input,select,optgroup,textarea",
  ".visible{",
  ".fixed{",
  ".container{",
  ".table{",
]) {
  if (source.includes(forbidden)) throw new Error(`frontend asset contains forbidden browser artifact: ${forbidden}`);
}
const digest = createHash("sha256").update(bytes).digest("hex");
const integrity = `sha256-${createHash("sha256").update(bytes).digest("base64")}`;

const descriptor = {
  schema: "praxis-console-source-module-v1",
  module_key: "praxis-identity",
  owner_service: "praxis-identity",
  version,
  shell_contract_version: "praxis-console-shell-v1",
  frontend_entry: `${moduleBasePath}/${entry}`,
  content_digest_sha256: digest,
  integrity,
  routes: [
    {
      path: "/identity/workload-keys",
      export: "mountPraxisIdentityModule",
      required_capabilities: ["praxis_service_workload_key.read"]
    },
    {
      path: "/organizations",
      export: "mountPraxisIdentityOrganizationsModule",
      required_capabilities: ["identity.organization_units.list"]
    },
    {
      path: "/members",
      export: "mountPraxisIdentityMembersModule",
      required_capabilities: ["identity.users.search"]
    },
    {
      path: "/roles",
      export: "mountPraxisIdentityRolesModule",
      required_capabilities: ["identity.roles.search"]
    },
    {
      path: "/service-accounts",
      export: "mountPraxisIdentityServiceAccountsModule",
      required_capabilities: ["identity.users.search"]
    },
    {
      path: "/sso",
      export: "mountPraxisIdentitySSOModule",
      required_capabilities: ["auth.providers.manage_list"]
    },
    {
      path: "/access-policies",
      export: "mountPraxisIdentityAccessPoliciesModule",
      required_capabilities: ["identity.access_reviews.list"]
    },
    {
      path: "/identity/trusted-devices",
      export: "mountPraxisIdentityTrustedDevicesModule",
      required_capabilities: ["praxis_trusted_device.read"]
    },
    {
      path: "/identity/resource-delegations",
      export: "mountPraxisIdentityResourceDelegationsModule",
      required_capabilities: ["praxis_resource_delegation.read"]
    },
    {
      path: "/identity/account-security",
      export: "mountPraxisIdentityAccountSecurityModule",
      required_capabilities: []
    }
  ],
  navigation: [
    {
      group: "identity",
      key: "workload-keys",
      route: "/identity/workload-keys",
      icon: "key-round",
      labels: {
        "en-US": "Workload keys",
        "zh-CN": "服务签名密钥",
        "ja-JP": "ワークロードキー"
      },
      required_capabilities: ["praxis_service_workload_key.read"]
    },
    {
      group: "identity",
      key: "organizations",
      route: "/organizations",
      icon: "network",
      labels: {
        "en-US": "Organizations",
        "zh-CN": "组织架构",
        "ja-JP": "組織管理"
      },
      required_capabilities: ["identity.organization_units.list"]
    },
    {
      group: "identity",
      key: "members",
      route: "/members",
      icon: "users",
      labels: {
        "en-US": "Members",
        "zh-CN": "成员管理",
        "ja-JP": "メンバー管理"
      },
      required_capabilities: ["identity.users.search"]
    },
    {
      group: "identity",
      key: "roles",
      route: "/roles",
      icon: "shield-check",
      labels: {
        "en-US": "Roles",
        "zh-CN": "角色权限",
        "ja-JP": "ロールと権限"
      },
      required_capabilities: ["identity.roles.search"]
    },
    {
      group: "identity",
      key: "service-accounts",
      route: "/service-accounts",
      icon: "bot",
      labels: {
        "en-US": "Service accounts",
        "zh-CN": "服务账号",
        "ja-JP": "サービスアカウント"
      },
      required_capabilities: ["identity.users.search"]
    },
    {
      group: "identity",
      key: "sso",
      route: "/sso",
      icon: "fingerprint",
      labels: {
        "en-US": "Single sign-on",
        "zh-CN": "单点登录",
        "ja-JP": "シングルサインオン"
      },
      required_capabilities: ["auth.providers.manage_list"]
    },
    {
      group: "security",
      key: "access-policies",
      route: "/access-policies",
      icon: "lock-keyhole",
      labels: {
        "en-US": "Access governance",
        "zh-CN": "权限检查与评审",
        "ja-JP": "アクセスガバナンス"
      },
      required_capabilities: ["identity.access_reviews.list"]
    },
    {
      group: "security",
      key: "trusted-devices",
      route: "/identity/trusted-devices",
      icon: "laptop-key",
      labels: {
        "en-US": "Trusted devices",
        "zh-CN": "可信设备",
        "ja-JP": "信頼済みデバイス"
      },
      required_capabilities: ["praxis_trusted_device.read"]
    },
    {
      group: "security",
      key: "resource-delegations",
      route: "/identity/resource-delegations",
      icon: "workflow",
      labels: {
        "en-US": "Resource delegations",
        "zh-CN": "工作区授权",
        "ja-JP": "リソース委任"
      },
      required_capabilities: ["praxis_resource_delegation.read"]
    },
    {
      group: "security",
      key: "account-security",
      route: "/identity/account-security",
      icon: "shield-check",
      labels: {
        "en-US": "Account security",
        "zh-CN": "账号安全",
        "ja-JP": "アカウントセキュリティ"
      },
      required_capabilities: []
    }
  ],
  api_bindings: [{
    audience: "praxis-identity",
    path_prefixes: [
      "/api/identity-management/v1/",
      "/api/identity/v1/webauthn/",
      "/api/identity/v1/break-glass/"
    ],
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
    browser_session_path: "/api/identity/v1/auth"
  }],
  locales: ["en-US", "zh-CN", "ja-JP"],
  minimum_console_version: "0.1.0"
};

await writeFile(resolve(output, "module.json"), `${JSON.stringify(descriptor, null, 2)}\n`, { mode: 0o644 });
