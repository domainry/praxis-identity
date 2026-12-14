import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { workloadKeyPermissions } from "./project-client";
import { WorkloadKeysPage } from "./WorkloadKeysPage";
import type { PraxisIdentityHost } from "./contracts";

describe("WorkloadKeysPage", () => {
  it("loads through the broker and renders only public current-tenant metadata", async () => {
    let requestCount = 0;
    let capturedAudience = "";
    const request: PraxisIdentityHost["request"] = async (input) => {
      requestCount += 1;
      capturedAudience = input.audience;
      return new Response(JSON.stringify({
      items: [{
        application_key: "praxis-llm-gateway",
        subject_id: "service-praxis-llm-gateway",
        key_id: "key-1",
        public_key_thumbprint: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        authorization_revision: "revision-1",
        permissions: [],
        status: "active",
        revision: 1,
        created_at_ms: 1_796_727_600_000,
        updated_at_ms: 1_796_727_600_000,
      }],
      }), { headers: { "Content-Type": "application/json" } });
    };
    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (permission) => permission === workloadKeyPermissions.read,
      request,
    };
    render(<WorkloadKeysPage host={host} />);
    assert.ok(screen.getByText("Loading workload keys…"));
    await waitFor(() => assert.ok(screen.getAllByText("praxis-llm-gateway").length > 0));
    assert.equal(requestCount, 1);
    assert.equal(capturedAudience, "praxis-identity");
    assert.equal(document.body.textContent?.includes("tenant-"), false);
    assert.equal((screen.getByRole("button", { name: "Rotate key" }) as HTMLButtonElement).disabled, true);
  });

  it("does not call the broker when read capability is absent", async () => {
    let requestCount = 0;
    const request: PraxisIdentityHost["request"] = async () => {
      requestCount += 1;
      throw new Error("unexpected request");
    };
    const host: PraxisIdentityHost = { locale: "zh-CN", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => false, request };
    render(<WorkloadKeysPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("当前账号没有管理工作负载密钥的权限。")));
    assert.equal(requestCount, 0);
  });

});
