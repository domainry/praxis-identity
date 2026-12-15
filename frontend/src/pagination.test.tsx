import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React, { useState } from "react";
import { PaginationBar, type PageSizeOption } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator } from "./i18n";
import { MembersPage } from "./MembersPage";
import { memberPermissions } from "./project-client";

describe("PaginationBar (server-side cursor pagination)", () => {
  it("stays visible on a single page, formats total/page summary, and emits page-size changes", async () => {
    const i18n = translator("zh-CN");
    const sizes: PageSizeOption[] = [];
    let nextCalls = 0;
    let prevCalls = 0;

    function Harness() {
      const [pageSize, setPageSize] = useState<PageSizeOption>(20);
      return (
        <PaginationBar
          page={1}
          pageSize={pageSize}
          itemCount={3}
          total={3}
          hasPrevious={false}
          hasNext={false}
          i18n={i18n}
          onPrevious={() => { prevCalls += 1; }}
          onNext={() => { nextCalls += 1; }}
          onPageSizeChange={(next) => {
            sizes.push(next);
            setPageSize(next);
          }}
        />
      );
    }

    render(<Harness />);
    assert.ok(screen.getByText("本页 3 条 · 共 3 条 · 第 1 页"));
    assert.ok(screen.getByRole("button", { name: "上一页" }).hasAttribute("disabled"));
    assert.ok(screen.getByRole("button", { name: "下一页" }).hasAttribute("disabled"));

    fireEvent.click(screen.getByRole("combobox", { name: "每页条数" }));
    fireEvent.click(await screen.findByRole("option", { name: "100" }));
    assert.deepEqual(sizes, [100]);
    assert.equal(nextCalls, 0);
    assert.equal(prevCalls, 0);
  });

  it("hides only when page 1 has zero items and renders summary without total when omitted", () => {
    const i18n = translator("en-US");
    const { rerender } = render(
      <PaginationBar
        page={1}
        pageSize={20}
        itemCount={0}
        hasPrevious={false}
        hasNext={false}
        i18n={i18n}
        onPrevious={() => undefined}
        onNext={() => undefined}
        onPageSizeChange={() => undefined}
      />,
    );
    assert.equal(screen.queryByRole("combobox", { name: "Rows per page" }), null);

    rerender(
      <PaginationBar
        page={2}
        pageSize={20}
        itemCount={5}
        hasPrevious={true}
        hasNext={true}
        i18n={i18n}
        onPrevious={() => undefined}
        onNext={() => undefined}
        onPageSizeChange={() => undefined}
      />,
    );
    assert.ok(screen.getByText("5 on this page · Page 2"));
    assert.equal(screen.getByRole("button", { name: "Previous" }).hasAttribute("disabled"), false);
    assert.equal(screen.getByRole("button", { name: "Next" }).hasAttribute("disabled"), false);
  });

  it("reloads MembersPage from page 1 with the new server limit when page size changes", async () => {
    const requestedPaths: string[] = [];
    const member = {
      id: 1,
      user_id: "user_1",
      name: "Alice Chen",
      email: "alice@example.com",
      account_type: "human",
      reporting_path: "/user_1",
      status: "active",
      version: 1,
      created_at: "2026-12-10T01:00:00Z",
      updated_at: "2026-12-10T01:00:00Z",
    };
    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "receipt",
      hasCapability: (capability) => capability === memberPermissions.search,
      request: async (input) => {
        requestedPaths.push(input.path);
        const url = new URL(`https://identity.example${input.path}`);
        const limit = Number(url.searchParams.get("limit") ?? "50");
        const after = url.searchParams.get("after");
        return new Response(
          JSON.stringify({
            items: [{ ...member, user_id: after ? "user_2" : "user_1", name: after ? "Bob Lin" : "Alice Chen" }],
            page_size: limit,
            total: 2,
            has_next: !after,
            ...(!after ? { next_id: "user_1" } : {}),
          }),
          { headers: { "Content-Type": "application/json" } },
        );
      },
    };

    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Alice Chen").length > 0));
    assert.equal(requestedPaths[0], "/api/identity-management/v1/members?limit=20");

    // Navigate to page 2
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => assert.ok(screen.getAllByText("Bob Lin").length > 0));
    assert.equal(requestedPaths[1], "/api/identity-management/v1/members?limit=20&after=user_1");

    // Change page size -> resets cursor back to page 1 with limit=50
    fireEvent.click(screen.getByRole("combobox", { name: "Rows per page" }));
    fireEvent.click(await screen.findByRole("option", { name: "50" }));
    await waitFor(() => assert.ok(screen.getAllByText("Alice Chen").length > 0));
    assert.equal(requestedPaths[2], "/api/identity-management/v1/members?limit=50");
  });
});
