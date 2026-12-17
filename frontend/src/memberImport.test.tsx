import React from "react";
import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { zipSync, strToU8 } from "fflate";
import { csvRows, excelRows, previewMembers } from "./memberImport";
import { BatchImportMembersDialog } from "./BatchImportMembersDialog";
import { translator } from "./i18n";
import type { OrganizationUnit, memberClient, MemberInput } from "./project-client";

const org = {
  organizationUnitId: "unit",
  name: "研发",
  code: "RD",
  ancestorIds: [],
  status: "active",
} as unknown as OrganizationUnit;
test("CSV physical lines, quoted fields, duplicated and missing fields, ambiguous organization", () => {
  const parsed = csvRows(
    '\ufeff姓名,邮箱,工号,组织编码\r\n"Doe, ""John""",J@example.com,001,RD\r\n\r\n"two\nlines",j@example.com,,unknown\n,,01,研发',
  );
  assert.deepEqual(
    parsed.map((r) => r.line),
    [1, 2, 4, 6],
  );
  const rows = previewMembers(parsed, [org, { ...org, code: "other" }], "", new Set());
  assert.equal(rows[0]?.name, 'Doe, "John"');
  assert.deepEqual(rows[0]?.errors, ["文件内重复邮箱"]);
  assert.deepEqual(rows[1]?.errors, ["姓名缺失或无效", "文件内重复邮箱", "组织不存在或已停用"]);
  assert.deepEqual(rows[2]?.errors, ["姓名缺失或无效", "邮箱缺失或无效", "组织重名，请使用编码"]);
  assert.throws(() => csvRows('"bad,quoted'), /引号/);
});
test("XLSX uses worksheet relationships, sparse rows, shared strings, inline strings, rejects formulas", () => {
  const book = (cell: string) =>
    zipSync({
      "xl/workbook.xml": strToU8('<workbook xmlns:r="urn:r"><sheets><sheet r:id="r1"/></sheets></workbook>'),
      "xl/_rels/workbook.xml.rels": strToU8(
        '<Relationships><Relationship Id="r1" Target="worksheets/sheet3.xml"/></Relationships>',
      ),
      "xl/sharedStrings.xml": strToU8("<sst><si><t>姓名甲</t></si></sst>"),
      "xl/worksheets/sheet3.xml": strToU8(
        '<worksheet><sheetData><row r="9"><c r="A9" t="s"><v>0</v></c><c r="B9" t="inlineStr"><is><t>a@example.org</t></is></c>' +
          cell +
          '<c r="D9" t="inlineStr"><is><t>RD</t></is></c></row></sheetData></worksheet>',
      ),
    });
  const rows = previewMembers(excelRows(book("")), [org], "", new Set());
  assert.deepEqual(rows, [
    {
      line: 9,
      name: "姓名甲",
      email: "a@example.org",
      workerNumber: "",
      organizationId: "unit",
      organization: "研发",
      errors: [],
    },
  ]);
  assert.throws(() => excelRows(book('<c r="C9"><f>1</f></c>')), /公式/);
});
test("existing emails on page two block submission, retry includes only failures and preserves worker numbers", async () => {
  const sent: string[] = [];
  const client = {
    list: async ({ after }: { after?: string }) =>
      after
        ? { items: [{ email: "known@example.org" }], hasNext: false }
        : { items: [], nextCursor: "page2", hasNext: true },
    invite: async (input: MemberInput) => {
      sent.push(input.workerNumber!);
      if (sent.length === 2) throw Error("offline");
      return { deliveryStatus: "sent" };
    },
  } as unknown as ReturnType<typeof memberClient>;
  const done: number[] = [];
  render(
    <BatchImportMembersDialog
      open
      canInvite
      canCreate={false}
      canRead
      client={client}
      organizations={[org]}
      i18n={translator("zh-CN")}
      onClose={() => {}}
      onDone={(n) => done.push(n)}
      failureMessage={() => "导入失败"}
    />,
  );
  const input = screen.getByLabelText("粘贴 CSV");
  fireEvent.change(input, { target: { value: "甲,Known@example.org,01,RD" } });
  await screen.findByText("邮箱已存在");
  fireEvent.change(input, { target: { value: "甲,a@example.org,01,RD\n乙,b@example.org,02,RD" } });
  fireEvent.click(screen.getByText("开始导入 (2)"));
  fireEvent.click(await screen.findByText("仅重试失败行 (1)"));
  await waitFor(() => assert.deepEqual(sent, ["01", "02", "02"]));
  fireEvent.click(await screen.findByText("关闭"));
  assert.deepEqual(done, [2]);
});
test("delivery failure retries the invitation without recreating a member", async () => {
  const calls: string[] = [];
  const client = {
    invite: async () => {
      calls.push("invite");
      return { member: { userId: "member" }, deliveryStatus: "failed" };
    },
    resendInvitation: async (id: string) => calls.push("resend-" + id),
  } as unknown as ReturnType<typeof memberClient>;
  render(
    <BatchImportMembersDialog
      open
      canInvite
      canCreate={false}
      canRead={false}
      client={client}
      organizations={[org]}
      i18n={translator("zh-CN")}
      onClose={() => {}}
      onDone={() => {}}
      failureMessage={() => "失败"}
    />,
  );
  fireEvent.change(screen.getByLabelText("粘贴 CSV"), { target: { value: "甲,a@example.org,01,RD" } });
  fireEvent.click(screen.getByText("开始导入 (1)"));
  fireEvent.click(await screen.findByText("仅重试失败行 (1)"));
  await waitFor(() => assert.deepEqual(calls, ["invite", "resend-member"]));
});
