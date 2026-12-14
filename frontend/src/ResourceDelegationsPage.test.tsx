import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import type { PraxisIdentityHost } from "./contracts";
import { resourceDelegationPermissions } from "./project-client";
import { ResourceDelegationsPage } from "./ResourceDelegationsPage";

describe("ResourceDelegationsPage", () => {
  it("loads only the low-sensitive projection and opens creation in a dialog", async () => {
    const request: PraxisIdentityHost["request"] = async () => new Response(JSON.stringify({ items: [{
      delegation_id: "delegation-1", actor_application_key: "agent-service-1", workspace_id: "workspace-1",
      audience: "praxis-control", resource: "runtime_workspace", action: "operate", purpose: "agent_execution",
      status: "active", revision: 1, created_at_ms: 1_796_727_600_000, updated_at_ms: 1_796_727_600_000,
      expires_at_ms: 1_796_814_000_000,
    }] }), { headers: { "Content-Type": "application/json" } });
    const host: PraxisIdentityHost = {
      locale: "en-US", requestActionAssurance: async () => "unused", hasCapability: () => true, request,
    };
    render(<ResourceDelegationsPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("agent-service-1").length > 0));
    assert.equal(document.body.textContent?.includes("access_token"), false);
    fireEvent.click(screen.getByRole("button", { name: "New delegation" }));
    assert.ok(screen.getByRole("dialog", { name: "Create resource delegation" }));
    assert.ok(screen.getByLabelText("Service account"));
    assert.ok(screen.getByLabelText("Workspace"));
  });

  it("does not call the broker without read capability", async () => {
    let calls = 0;
    const host: PraxisIdentityHost = {
      locale: "zh-CN", requestActionAssurance: async () => "unused",
      hasCapability: (capability) => capability === resourceDelegationPermissions.create,
      request: async () => { calls += 1; throw new Error("unexpected request"); },
    };
    render(<ResourceDelegationsPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("当前主体没有读取资源委托的权限。")));
    assert.equal(calls, 0);
  });
});
