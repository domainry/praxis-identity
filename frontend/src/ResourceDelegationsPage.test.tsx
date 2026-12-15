import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import type { PraxisIdentityHost } from "./contracts";
import { resourceDelegationPermissions } from "./project-client";
import { ResourceDelegationsPage } from "./ResourceDelegationsPage";

describe("ResourceDelegationsPage", () => {
  class ChoiceField extends HTMLElement {
    config!: React.JSX.IntrinsicElements["praxis-choice"]["config"];
  }
  window.customElements.define("praxis-choice", ChoiceField);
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
    const [actor, workspace] = document.querySelectorAll<ChoiceField>("praxis-choice");
    assert.ok(actor && workspace);
    assert.equal(actor.config.label, "Service account");
    assert.equal(actor.config.inputId, "delegation-actor");
    assert.equal(typeof actor.config.load, "function");
    assert.equal(workspace.config.label, "Workspace");
    assert.equal(workspace.config.inputId, "delegation-workspace");
    assert.equal(workspace.config.custom, true);
  });

  it("does not call the broker without read capability", async () => {
    let calls = 0;
    const host: PraxisIdentityHost = {
      locale: "zh-CN", requestActionAssurance: async () => "unused",
      hasCapability: (capability) => capability === resourceDelegationPermissions.create,
      request: async () => { calls += 1; throw new Error("unexpected request"); },
    };
    render(<ResourceDelegationsPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("当前账号没有查看工作区授权的权限。")));
    assert.equal(calls, 0);
  });
});
