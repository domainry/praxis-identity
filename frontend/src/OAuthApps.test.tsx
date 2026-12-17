import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { SSOPage } from "./SSOPage";
import { ssoPermissions } from "./project-client";
import type { PraxisIdentityHost } from "./contracts";

test("OAuth tab creates a scoped client, reveals its secret once and shows deployment endpoints", async () => {
  window.requestAnimationFrame ??= (cb) => window.setTimeout(() => cb(performance.now()), 0);
  window.cancelAnimationFrame ??= (id) => window.clearTimeout(id);
  const redirect = "https://example.com/callback";
  const host: PraxisIdentityHost = {
    locale: "zh-CN",
    hasCapability: (key) =>
      key === ssoPermissions.providers || key === ssoPermissions.setup,
    requestActionAssurance: async () => "receipt",
    request: async ({ path, init }) => {
      if (path.endsWith("/providers")) return Response.json([]);
      assert.equal(path, "/api/identity-management/v1/sso/oauth-apps");
      if (init?.method === "POST") {
        const data = JSON.parse(String(init.body));
        assert.equal(data.name, "工单");
        assert.equal(data.scope, "profile");
        assert.equal(data.redirect_uri, redirect);
        return Response.json({
          client_id: "px_app",
          client_secret: "only-visible-once",
        });
      }
      return Response.json({
        origin: "https://console.example.com",
        items: [],
      });
    },
  };
  render(<SSOPage host={host} />);
  fireEvent.click(screen.getByRole("tab", { name: "OAuth 应用" }));
  await screen.findByText(/暂无应用/);
  fireEvent.click(screen.getByRole("button", { name: "创建应用" }));
  const dialog = within(await screen.findByRole("dialog"));
  fireEvent.change(dialog.getByLabelText("应用名称"), {
    target: { value: "工单" },
  });
  fireEvent.change(
    dialog.getByPlaceholderText("https://app.example.com/oauth/callback"),
    { target: { value: redirect } },
  );
  fireEvent.click(dialog.getByRole("checkbox", { name: "邮箱地址" }));
  fireEvent.click(dialog.getByRole("button", { name: "创建应用" }));
  await screen.findByText("only-visible-once");
  fireEvent.click(screen.getByText("我已保存"));
  fireEvent.click(screen.getByRole("button", { name: "接入文档" }));
  await screen.findByText("https://console.example.com/oauth2/token");
  assert.equal(screen.queryByText("only-visible-once"), null);
});
