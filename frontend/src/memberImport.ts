import Papa from "papaparse";
import { unzipSync } from "fflate";
import type { OrganizationUnit, memberClient } from "./project-client";
export type SheetRow = { line: number; cells: string[] };
export const maxFile = 2 * 1024 * 1024;
function enforce(ok: unknown, message = "Excel 文件无效，请使用标准 .xlsx 文件"): asserts ok {
  if (!ok) throw Error(message);
}
function append(rows: SheetRow[], row: SheetRow) {
  if (!row.cells.some((cell) => cell.trim())) return;
  enforce(rows.length < 501, "每次最多导入 500 名成员");
  rows.push(row);
}
export function csvRows(text: string) {
  enforce(text.length <= maxFile, "文件超过 2 MiB");
  const rows: SheetRow[] = [];
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  let cursor = 0,
    line = 1;
  Papa.parse<string[]>(source, {
    delimiter: source.split("\n", 1)[0]?.includes("\t") && !source.split("\n", 1)[0]?.includes(",") ? "\t" : ",",
    newline: "\n",
    step(result) {
      enforce(!result.errors.length, "第 " + line + " 行 CSV 引号格式错误");
      append(rows, { line, cells: result.data });
      line += source.slice(cursor, result.meta.cursor).split("\n").length - 1;
      cursor = result.meta.cursor;
    },
  });
  return rows;
}
export function excelRows(buffer: Uint8Array) {
  enforce(buffer.length <= maxFile, "文件超过 2 MiB");
  let size = 0;
  const seen = new Set<string>();
  const files = unzipSync(buffer, {
    filter(entry) {
      if (
        !/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(
          entry.name,
        )
      )
        return false;
      size += entry.originalSize;
      enforce(size <= 8 * 1024 * 1024 && !seen.has(entry.name), "工作簿过大或包含重复文件");
      seen.add(entry.name);
      return true;
    },
  });
  function doc(path: string) {
    const file = files["xl/" + path];
    enforce(file);
    const xml = new TextDecoder("utf-8", { fatal: true }).decode(file);
    enforce(!/<!DOCTYPE|<!ENTITY/i.test(xml));
    const value = new window.DOMParser().parseFromString(xml, "application/xml");
    enforce(!value.querySelector("parsererror"));
    return value;
  }
  const nodes = (parent: Document | Element, name: string) => Array.from(parent.getElementsByTagNameNS("*", name));
  const sheet = nodes(doc("workbook.xml"), "sheet")[0];
  enforce(
    sheet && (!sheet.hasAttribute("state") || sheet.getAttribute("state") === "visible"),
    "请将成员数据放在可见的首个工作表",
  );
  const id = Array.from(sheet.attributes).find((a) => a.localName === "id")?.value;
  const target = nodes(doc("_rels/workbook.xml.rels"), "Relationship")
    .find((e) => e.getAttribute("Id") === id)
    ?.getAttribute("Target")
    ?.replace(/^\/xl\//, "");
  enforce(target && /^worksheets\/sheet\d+\.xml$/.test(target));
  const richText = (el: Element) =>
    nodes(el, "t")
      .map((n) => n.textContent)
      .join("");
  const strings = files["xl/sharedStrings.xml"] ? nodes(doc("sharedStrings.xml"), "si").map(richText) : [];
  const rows: SheetRow[] = [];
  let last = 0;
  for (const row of nodes(doc(target), "row")) {
    const line = Number(row.getAttribute("r") ?? last + 1);
    enforce(Number.isSafeInteger(line) && line > last && line <= 1048576);
    last = line;
    const cells: string[] = [];
    for (const cell of nodes(row, "c")) {
      const ref = cell.getAttribute("r") ?? "";
      const kind = cell.getAttribute("t");
      enforce(!nodes(cell, "f").length && kind !== "e", "第 " + line + " 行含公式或错误值，请粘贴为纯值");
      const raw = nodes(cell, "v")[0]?.textContent ?? "";
      const value = kind === "inlineStr" ? richText(cell) : kind === "s" ? strings[Number(raw)] : raw;
      enforce(value !== undefined);
      if (!value.trim()) continue;
      enforce(/^[A-Z]\d+$/.test(ref) && Number(ref.slice(1)) === line, "第 " + line + " 行列位置无效");
      const index = ref.charCodeAt(0) - 65;
      enforce(cells[index] === undefined);
      cells[index] = value;
    }
    append(rows, { line, cells: Array.from(cells, (c) => c ?? "") });
  }
  return rows;
}
export async function memberEmails(client: Pick<ReturnType<typeof memberClient>, "list">, signal: AbortSignal) {
  const emails = new Set<string>(),
    seen = new Set<string>();
  let after: string | undefined;
  for (;;) {
    signal.throwIfAborted();
    const page = await client.list({ after, limit: 100 }, signal);
    page.items.forEach((m) => {
      if (m.email) emails.add(m.email.trim().toLowerCase());
    });
    if (!page.hasNext) return emails;
    after = page.nextCursor;
    enforce(after && !seen.has(after), "成员分页异常");
    seen.add(after);
  }
}
export function previewMembers(
  input: SheetRow[],
  organizations: OrganizationUnit[],
  fallback: string,
  existing: Set<string>,
) {
  const titles = input[0]?.cells.map((c) => c.trim().toLowerCase()) ?? [];
  const keys = titles.map((c) =>
    [
      ["姓名", "name"],
      ["邮箱", "电子邮箱", "email"],
      ["工号", "worker number", "worker_no"],
      ["组织", "组织编码", "organization", "organization code"],
    ].findIndex((group) => group.includes(c)),
  );
  const header = keys.includes(1) || (keys.includes(0) && !titles.some((v) => v.includes("@")));
  if (header)
    enforce(
      keys.includes(0) && keys.includes(1) && keys.every((v, i) => v < 0 || keys.indexOf(v) === i),
      "表头需包含唯一的姓名和邮箱列，请检查重复列",
    );
  const source = input.slice(header ? 1 : 0);
  enforce(source.length <= 500, "每次最多导入 500 名成员");
  const counts = new Map<string, number>();
  const read = (row: SheetRow, index: number) => row.cells[header ? keys.indexOf(index) : index]?.trim() ?? "";
  for (const row of source) {
    const email = read(row, 1).toLowerCase();
    counts.set(email, (counts.get(email) ?? 0) + 1);
  }
  const active = organizations.filter((o) => o.status === "active");
  return source.map((row) => {
    const name = read(row, 0),
      email = read(row, 1).toLowerCase(),
      workerNumber = read(row, 2),
      org = read(row, 3);
    const matches = active.filter((o) =>
      org ? o.code === org || o.name === org : o.organizationUnitId === fallback,
    );
    const errors: string[] = [];
    if (!header && row.cells.length > 4) errors.push("列数过多");
    if (!name || name.length > 256 || /[\u0000\r\n<>]/.test(name)) errors.push("姓名缺失或无效");
    if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || email.length > 320) errors.push("邮箱缺失或无效");
    if (email && (counts.get(email) ?? 0) > 1) errors.push("文件内重复邮箱");
    if (existing.has(email)) errors.push("邮箱已存在");
    if (workerNumber.length > 128 || /[\u0000\r\n<>]/.test(workerNumber)) errors.push("工号无效");
    if (matches.length !== 1)
      errors.push(matches.length ? "组织重名，请使用编码" : org ? "组织不存在或已停用" : "请选择默认组织");
    return {
      line: row.line,
      name,
      email,
      workerNumber,
      organizationId: matches[0]?.organizationUnitId ?? "",
      organization: matches.length === 1 ? matches[0]!.name : org,
      errors,
    };
  });
}
