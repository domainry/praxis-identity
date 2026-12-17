import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { parseEnterpriseDomain, parseLoginPolicy, parseProvider, ssoClient } from "./project-client";

const provider = {
  key: "corporate_oidc",
  label: "Corporate OIDC",
  type: "oidc",
  enabled: true,
  issuer: "https://id.example.com",
  auth_url: "https://id.example.com/oauth2/authorize",
  token_url: "https://id.example.com/oauth2/token",
  userinfo_url: "https://id.example.com/oauth2/userinfo",
  client_id: "praxis-console",
  client_secret_configured: true,
  redirect_url: "https://console.example.com/api/auth/providers/corporate_oidc/callback",
  scope: "openid profile email",
  auto_create_users: false,
  default_role_key: "",
  role_mappings: [],
  configured_from: "tenant_store",
  revision: 1,
};

describe("SSO browser boundary", () => {
  it("accepts the safe provider projection and rejects credential or tenant fields", () => {
    assert.equal(parseProvider(provider).secretConfigured, true);
    assert.throws(() => parseProvider({ ...provider, client_secret: "must-not-leak" }), /invalid_response/);
    assert.throws(() => parseProvider({ ...provider, tenant_id: "other-tenant" }), /invalid_response/);
    assert.throws(() => parseProvider({ ...provider, label: "<script>alert(1)</script>" }), /invalid_response/);
  });

  it("rejects additive secret fields in policy and domain responses", () => {
    assert.equal(parseLoginPolicy({ local_password_enabled: true, require_mfa_when_enrolled: false, revision: 2 }).revision, 2);
    assert.throws(() => parseLoginPolicy({ local_password_enabled: true, require_mfa_when_enrolled: false, revision: 2, token: "secret" }), /invalid_response/);
    const domain = { domain_id: "domain-1", domain: "example.com", status: "pending", dns_record_name: "_domainry.example.com", dns_record_value: "challenge", revision: 1, updated_at: "2026-12-10T00:00:00Z" };
    assert.equal(parseEnterpriseDomain(domain).domain, "example.com");
    assert.throws(() => parseEnterpriseDomain({ ...domain, tenant_id: "other-tenant" }), /invalid_response/);
  });

  it("uses the fixed service audience and never accepts tenant identity from the page", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = ssoClient(host(async (input) => {
      captured = input;
      return jsonResponse({ provider, setup_check: { provider: "corporate_oidc", status: "configured", enabled: true, checks: [], next_steps: [] }, effective: true });
    }));
    await client.saveProvider({
      key: "corporate_oidc", label: "Corporate OIDC", type: "oidc", issuer: "https://id.example.com",
      authorizationURL: "https://id.example.com/oauth2/authorize", tokenURL: "https://id.example.com/oauth2/token",
      userInfoURL: "https://id.example.com/oauth2/userinfo", clientID: "praxis-console", secret: "replacement-secret",
      redirectURL: "https://console.example.com/api/auth/providers/corporate_oidc/callback", scope: "openid profile email", autoCreateUsers: false, roleMappings: [],
      revision: 1,
    });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/sso/providers/corporate_oidc");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal("tenant_id" in body, false);
    assert.equal("user_id" in body, false);
    assert.equal(body.client_secret, "replacement-secret");
    assert.equal(body.expected_revision, 1);
    assert.equal(body.redirect_url, provider.redirect_url);
    assert.match((captured?.init?.headers as Headers).get("Idempotency-Key") ?? "", /^praxis-identity_sso_/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}

it("only posts an issuer to Identity and accepts a matching issuer with secure endpoints", async () => {
  const doc = {issuer:provider.issuer, authorization_endpoint:provider.auth_url,
    token_endpoint:provider.token_url, userinfo_endpoint:provider.userinfo_url};
  const client = ssoClient(host(async call => {
    assert.equal(call.path,"/api/identity-management/v1/sso/oidc/discover");
    assert.equal(call.audience,"praxis-identity");
    assert.equal(call.init?.method,"POST");
    assert.deepEqual(JSON.parse(String(call.init.body)),{issuer:provider.issuer});
    return jsonResponse(doc);
  }));
  assert.deepEqual(await client.discover(provider.issuer), {issuer:provider.issuer, authorizationURL:provider.auth_url,
    tokenURL:provider.token_url,userInfoURL:provider.userinfo_url});
  for (const change of [{issuer:provider.issuer+"/other"}, {token_endpoint:"http://insecure.example.com"}]) {
    await assert.rejects(ssoClient(host(async () => jsonResponse({...doc,...change}))).discover(provider.issuer), /invalid_response/);
  }
});

it("uses scoped directory actions and never accepts a secret from a listing",async()=>{
 const client=ssoClient(host(async({path,init})=>{
 assert.equal(path,"/api/identity-management/v1/sso/directory/svc_directory/tokens")
 if(init?.method==="GET")return jsonResponse({keys:[{credential_id:"id",user_id:"svc_directory",status:"active",expires_at:"2030-01-01",token:"unexpected"}],events:[]})
 assert.ok(new Headers(init?.headers).has("Idempotency-Key"))
 assert.deepEqual(JSON.parse(String(init?.body)),{action:"rotate",id:"id"})
 return jsonResponse({token:"one-time"},201)
 }))
 assert.equal(await client.changeDirectory("svc_directory","rotate","id"),"one-time")
 await assert.rejects(client.directory("svc_directory"))
 await assert.rejects(client.directory("../other"))
})
