import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { SSOPage } from "./SSOPage";
import { ssoPermissions } from "./project-client";
import type { PraxisIdentityHost } from "./contracts";

test("OIDC discovery fills all endpoints and preserves manual edits on issuer mismatch", async () => {
  const issuer = "https://id.example.com/tenant";
  let calls = 0;
  let pending: AbortSignal | null | undefined;
  const host: PraxisIdentityHost = {
    locale:"en-US", requestActionAssurance:async () => "receipt",
    hasCapability: capability => capability === ssoPermissions.providers || capability === ssoPermissions.setup,
    request: async input => {
      if (input.path.endsWith("/providers")) return Response.json([]);
      assert.equal(input.path,"/api/identity-management/v1/sso/oidc/discover");
      calls++;
      if (calls === 3) {
        pending = input.init?.signal;
        return new Promise<Response>((_,reject) => pending?.addEventListener("abort", () => reject(new Error("cancelled"))));
      }
      return calls === 1 ? Response.json({issuer,authorization_endpoint:issuer+"/login",
        token_endpoint:issuer+"/token",userinfo_endpoint:issuer+"/user"}) :
        Response.json({code:"oidc_issuer_mismatch"},{status:422});
    },
  };
  render(<SSOPage host={host}/>);
  fireEvent.click(await screen.findByRole("button",{name:"Add provider"}));
  const dialog = await screen.findByRole("dialog");
  const field = (key:string) => dialog.querySelector<HTMLInputElement>("#sso-"+key)!;
  const fill = (key:string, value:string) => fireEvent.change(field(key),{target:{value}});
  fill("key","corporate");
  fill("label","Corporate login");
  fireEvent.click(within(dialog).getByRole("button",{name:"Next"}));
  fill("issuer",issuer);
  fireEvent.click(within(dialog).getByText("自动发现"));
  await within(dialog).findByText(/已自动填充/);
  assert.equal(field("auth").value,issuer+"/login");
  assert.equal(field("token").value,issuer+"/token");
  assert.equal(field("userinfo").value,issuer+"/user");
  fill("token",issuer+"/manual");
  fireEvent.click(within(dialog).getByText("自动发现"));
  await within(dialog).findByText(/已保留原配置/);
  assert.equal(field("token").value,issuer+"/manual");
  assert.equal(calls,2);
  fireEvent.click(within(dialog).getByText("自动发现"));
  fill("issuer",issuer+"/other");
  assert.equal(pending?.aborted,true);
  assert.equal(field("token").value,issuer+"/manual");
});

test("SAML upload and pasted previews keep the original config until explicitly applied",async()=>{
 const endpoint="https://id.example.com/login";
 const pem="-----BEGIN CERTIFICATE-----\nYWJj\n-----END CERTIFICATE-----\n";
 const host:PraxisIdentityHost={locale:"en-US",requestActionAssurance:async()=>"receipt",hasCapability:c=>c===ssoPermissions.providers||c===ssoPermissions.setup,
 request:async input=>{
 if(input.path.endsWith("/providers"))return Response.json([]);
 assert.equal(input.path,"/api/identity-management/v1/sso/saml/metadata");
 const {xml}=JSON.parse(String(input.init?.body));
 const upload=xml==="<uploaded/>";
 return Response.json({entity:"https://id.example.com",redirect:upload?[endpoint]:[],post:[endpoint+"/post"],certificates:["A","B"].map(x=>({pem:pem.replace("YWJj","YWJ"+x),expires:"2030-01-01T00:00:00Z",sha256:x.repeat(64)})),issues:upload?[]:["post_only"]});
 }};
 render(<SSOPage host={host}/>);
 fireEvent.click(await screen.findByRole("button",{name:"Add provider"}));
 const dialog=await screen.findByRole("dialog");
 const field=(name:string)=>dialog.querySelector<HTMLInputElement>("#sso-"+name)!;
 const fill=(name:string,value:string)=>fireEvent.change(field(name),{target:{value}});
 fill("key","corporate");fill("label","Corporate");
 fireEvent.keyDown(field("type"),{key:"ArrowDown"});
 fireEvent.click(await screen.findByRole("option",{name:"SAML 2.0"}));
 fireEvent.click(within(dialog).getByRole("button",{name:"Next"}));
 fill("issuer","https://original.example.com");
 fill("client","sp-original");
 fill("saml-xml","<post-only/>");
 fireEvent.click(within(dialog).getByText("预览 Metadata"));
 await within(dialog).findByText(/仅提供 HTTP-POST/);
 assert.equal(field("issuer").value,"https://original.example.com");
 assert.ok((within(dialog).getByText("应用到表单") as HTMLButtonElement).disabled);
 fireEvent.change(field("saml-file"),{target:{files:[new File(["<uploaded/>"],"metadata.xml",{type:"application/xml"})]}});
 await within(dialog).findByText("HTTP-Redirect · "+endpoint);
 assert.equal(field("issuer").value,"https://original.example.com");
 fireEvent.click(within(dialog).getByText("应用到表单"));
 assert.equal(field("auth").value,endpoint);
 assert.equal(field("issuer").value,"https://id.example.com");
 assert.equal(field("client").value,"sp-original");
 assert.equal(field("secret").value.split("BEGIN CERTIFICATE").length,3);
});

import {SsoDiagnostics} from "./SsoDiagnostics";
import type {SSOProvider,SSOEnterpriseDomain} from "./project-client";
for(const type of ["oidc","saml"])test(type+" login test uses verified domain and displays mapping",async()=>{
 const host={locale:"zh-CN",testSSO:async(key:string,domain:string)=>{
 assert.equal(key,"idp")
 assert.equal(domain,"corp.test")
 return {userId:"member-42",email:"mapped@corp.test",role:"reader"}
 }} as unknown as PraxisIdentityHost
 const view=render(<SsoDiagnostics host={host} item={{key:"idp",type,enabled:true,autoCreateUsers:true} as SSOProvider} domains={[{domain:"corp.test",status:"verified"} as SSOEnterpriseDomain]}/>)
 fireEvent.click(screen.getByText("测试登录"))
 await screen.findByText(/mapped@corp.test · member-42 · reader/)
 view.unmount()
})

test("changing SSO tabs closes the provider inspector for pointer and keyboard navigation", async () => {
  const host: PraxisIdentityHost = {
    locale: "zh-CN",
    requestActionAssurance: async () => "receipt",
    hasCapability: capability => capability === ssoPermissions.providers,
    request: async () => Response.json([{ key: "corp", label: "Corporate", type: "oidc", enabled: true, revision: 1 }]),
  };
  render(<SSOPage host={host} />);
  const providers = screen.getByRole("tab", { name: "登录提供方" });
  for (const target of ["已验证域名", "登录策略"]) {
    fireEvent.click(providers);
    fireEvent.click(await screen.findByRole("row", { name: /Corporate/ }));
    assert.ok(screen.getByRole("complementary", { name: "Corporate" }));
    const tab = screen.getByRole("tab", { name: target });
    if (target === "已验证域名") fireEvent.click(tab);
    else fireEvent.keyDown(providers, { key: "End" });
    assert.equal(tab.getAttribute("aria-selected"), "true");
    assert.equal(screen.queryByRole("complementary"), null);
    assert.equal(document.documentElement.dataset.praxisInspectorOpen, undefined);
  }
});
