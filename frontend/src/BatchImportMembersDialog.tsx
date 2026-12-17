import { UploadCloud } from "lucide-react";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { Button, Dialog, DialogContent, Field, Input, Select, SelectOption, Textarea } from "./components/ui";
import { organizationChoices } from "./organizations";
import type { OrganizationUnit, memberClient, MemberInput } from "./project-client";
import type { Translator } from "./i18n";
import { csvRows, excelRows, memberEmails, maxFile, previewMembers, type SheetRow } from "./memberImport";

type Props = {
  open: boolean;
  organizations: OrganizationUnit[];
  client: ReturnType<typeof memberClient>;
  i18n: Translator;
  canInvite: boolean;
  canCreate: boolean;
  canRead: boolean;
  failureMessage(e: unknown): string;
  onClose(): void;
  onDone(count: number): void;
};
export function BatchImportMembersDialog(props: Props) {
  return props.open ? <Batch {...props} /> : null;
}
function Batch({
  organizations,
  client,
  i18n,
  canInvite,
  canCreate,
  canRead,
  failureMessage,
  onClose,
  onDone,
}: Props) {
  const [text, setText] = useState("");
  const [sheet, setSheet] = useState<SheetRow[]>();
  const [org, setOrg] = useState("");
  const [mode, setMode] = useState(canInvite ? "invite" : "direct");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const alive = useRef(true);
  const [existing, setExisting] = useState<Set<string>>();
  const [lookupError, setLookupError] = useState(false);
  const [filename, setFilename] = useState("");
  const [fileError, setFileError] = useState("");
  const [results, setResults] = useState<Map<number, string>>(new Map());
  const undelivered = useRef(new Map<number, string>());
  const passwords = useRef(new Map<number, string>());
  const [revealed, reveal] = useState<number>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    alive.current = true;
    const controller = new AbortController();
    if (canRead)
      void memberEmails(client, controller.signal)
        .then((value) => {
          if (!controller.signal.aborted) setExisting(value);
        })
        .catch(() => {
          if (!controller.signal.aborted) setLookupError(true);
        });
    return () => {
      controller.abort();
      alive.current = false;
    };
  }, [client, canRead, retry]);
  const { rows, error } = useMemo(() => {
    try {
      return {
        rows: previewMembers(sheet ?? csvRows(text), organizations, org, existing ?? new Set()),
        error: "",
      };
    } catch (e) {
      return { rows: [], error: e instanceof Error ? e.message : "文件格式错误" };
    }
  }, [sheet, text, organizations, org, existing]);
  const success = rows.filter((r) => results.get(r.line) === "").length;
  const pending = rows.filter((r) => results.get(r.line) !== "");
  const frozen = busy || results.size > 0;
  const blocked =
    busy || !pending.length || rows.some((r) => r.errors.length) || !!fileError || (canRead && !existing);
  const close = () => {
    if (!busy) success + undelivered.current.size ? onDone(success + undelivered.current.size) : onClose();
  };
  async function read(file: File) {
    setBusy(true);
    setFilename(file.name);
    setText("");
    setSheet(undefined);
    setFileError("");
    try {
      if (file.size > maxFile) throw Error("文件超过 2 MiB");
      const buffer = await file.arrayBuffer();
      if (/\.xlsx$/i.test(file.name)) setSheet(excelRows(new Uint8Array(buffer)));
      else if (/\.(txt|csv)$/i.test(file.name))
        setText(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
      else throw Error("请使用 CSV 或 XLSX 文件");
    } catch (e) {
      setFileError(
        e instanceof Error && /[\u4e00-\u9fff]/.test(e.message)
          ? e.message
          : "文件无法读取，请使用 UTF-8 CSV 或 XLSX 文件",
      );
    } finally {
      setBusy(false);
    }
  }
  async function submit() {
    if (blocked || lock.current) return;
    lock.current = true;
    setBusy(true);
    const next = new Map(results);
    try {
      for (const row of pending) {
        if (!alive.current) break;
        const payload: MemberInput = {
          name: row.name,
          email: row.email,
          organizationId: row.organizationId,
          workerNumber: row.workerNumber || undefined,
          workerType: "employee",
          locale: i18n.locale,
        };
        try {
          const pendingId = undelivered.current.get(row.line);
          if (pendingId) {
            await client.resendInvitation(pendingId);
            undelivered.current.delete(row.line);
          } else if (mode === "invite") {
            const invitation = await client.invite(payload);
            if (invitation.deliveryStatus === "failed")
              undelivered.current.set(row.line, invitation.member.userId);
          } else passwords.current.set(row.line, (await client.create(payload)).initialPassword);
          next.set(
            row.line,
            undelivered.current.has(row.line) ? "成员已创建，邮件未送达，重试将仅重发邀请" : "",
          );
        } catch (e) {
          next.set(row.line, failureMessage(e) || "导入失败");
        }
        setResults(new Map(next));
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        kind="wide"
        title="批量导入成员"
        description="UTF-8 CSV 或 Excel (.xlsx) 首表，最多 500 行、2 MiB。列顺序为姓名、邮箱、工号、组织编码。后两列可选，工号请使用文本格式。"
        closeLabel={i18n.text("close")}
      >
        <form
          className="pi-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {!frozen && (
            <>
              <Field label="默认归属组织" htmlFor="pi-batch-org">
                <praxis-choice
                  config={{
                    inputId: "pi-batch-org",
                    label: "默认归属组织",
                    value: org,
                    options: organizationChoices(organizations),
                    onPick: setOrg,
                  }}
                />
              </Field>
              <Field label="导入方式" htmlFor="pi-batch-mode">
                <Select id="pi-batch-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
                  {canInvite && <SelectOption value="invite">发送邀请</SelectOption>}
                  {canCreate && <SelectOption value="direct">直接创建账号</SelectOption>}
                </Select>
              </Field>
              <Field label="上传 CSV 或 Excel" htmlFor="pi-batch-file">
                <label className="pi-upload">
                  <UploadCloud aria-hidden="true" size={26} />
                  <strong>{filename ? "重新选择文件" : "点击选择文件或拖放到这里"}</strong>
                  <span aria-live="polite">{filename || "CSV / XLSX · 最多 500 行 · 2 MiB"}</span>
                  <Input
                    unstyled
                    id="pi-batch-file"
                    type="file"
                    accept=".csv,.txt,.xlsx"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void read(f);
                    }}
                  />
                </label>
              </Field>
              <Field label={sheet ? "输入文本替换当前 Excel" : "粘贴 CSV"} htmlFor="pi-batch-csv">
                <Textarea
                  id="pi-batch-csv"
                  rows={3}
                  placeholder="姓名,邮箱,工号,组织编码"
                  value={text}
                  onChange={(e) => {
                    setFilename("");
                    setSheet(undefined);
                    setFileError("");
                    setText(e.target.value);
                  }}
                />
              </Field>
            </>
          )}
          {!canRead ? (
            <p>仅检查文件内重复邮箱，已有成员由服务端校验。</p>
          ) : lookupError ? (
            <p role="alert">
              读取成员失败
              <Button
                type="button"
                onClick={() => {
                  setLookupError(false);
                  setRetry((v) => v + 1);
                }}
              >
                重试读取
              </Button>
            </p>
          ) : !existing ? (
            <p>正在检查已有成员…</p>
          ) : null}
          {(fileError || error) && <p role="alert">{fileError || error}</p>}
          {rows.length > 0 && (
            <>
              <p role="status">
                共 {rows.length} 条，校验错误 {rows.filter((r) => r.errors.length).length} 条，成功 {success}{" "}
                条，失败 {results.size - success} 条
              </p>
              {passwords.current.size > 0 && <p>初始密码仅本次可见，关闭后无法再查看。</p>}
              <div style={{ overflow: "auto", maxHeight: "36vh" }}>
                <table style={{ width: "100%", textAlign: "left", overflowWrap: "anywhere" }}>
                  <thead>
                    <tr>
                      {["行号", "姓名", "邮箱", "工号", "组织", "结果"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.line}>
                        <td>{row.line}</td>
                        <td>{row.name}</td>
                        <td>{row.email}</td>
                        <td>{row.workerNumber}</td>
                        <td>{row.organization}</td>
                        <td className={row.errors.length || results.get(row.line) ? "pi-inline-error" : ""}>
                          {row.errors.join("、") ||
                            (results.has(row.line) ? results.get(row.line) || "成功" : "待导入")}
                          {passwords.current.has(row.line) && (
                            <>
                              <Button
                                type="button"
                                onClick={() => reveal(revealed === row.line ? undefined : row.line)}
                              >
                                {revealed === row.line ? "隐藏密码" : "查看初始密码"}
                              </Button>
                              {revealed === row.line && <code>{passwords.current.get(row.line)}</code>}
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <div className="pi-dialog-actions">
            <Button type="button" disabled={busy} onClick={close}>
              {i18n.text("close")}
            </Button>
            <Button type="submit" variant="primary" disabled={blocked}>
              {busy
                ? "处理中…"
                : results.size
                  ? "仅重试失败行 (" + pending.length + ")"
                  : "开始导入 (" + pending.length + ")"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
