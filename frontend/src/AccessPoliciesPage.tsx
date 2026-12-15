import { roleOptions } from "./choices";
import { roleClient, rolePermissions } from "./project-client";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, ChevronDown, Plus, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  accessPolicyClient,
  accessPolicyPermissions,
  newAccessReviewDecisionKey,
  type AccessReviewChallenge,
  type DecideAccessReviewInput,
  type AccessGovernanceReport,
  type AccessReview,
  type AccessReviewDecision,
  type AccessReviewItem,
  type AccessReviewStatus,
  type AccessPolicyClient,
  ApiFailure,
} from "./project-client";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  Badge,
  Button,
  DEFAULT_PAGE_SIZE,
  Dialog,
  DialogContent,
  Field,
  Input,
  PaginationBar,
  RowActions,
  Select,
  Textarea,
  useDialogReturnFocus,
  type PageSizeOption,
  type RowAction,
} from "./components/ui";
import { SelectOption } from "./components/ui/select-option";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";

type LoadState = "loading" | "ready" | "error" | "denied";
type ReviewRow = { review: AccessReview; item: AccessReviewItem };

const emptyReport: AccessGovernanceReport = {
  orphanPermissions: [], rolesWithoutMembers: [], expiredEntitlements: [], unboundAssignments: [], authorizationDrift: [],
};

export function AccessPoliciesPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => accessPolicyClient(host), [host]);
  const mayReadReport = host.hasCapability(accessPolicyPermissions.reports);
  const mayReadReviews = host.hasCapability(accessPolicyPermissions.reviews);
  const mayCreate = host.hasCapability(accessPolicyPermissions.create);
  const mayDecide = host.hasCapability(accessPolicyPermissions.decide);
  const [state, setState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [reportState, setReportState] = useState<LoadState>("loading");
  const [report, setReport] = useState(emptyReport);
  const [reviews, setReviews] = useState<AccessReview[]>([]);
  const [status, setStatus] = useState<"all" | AccessReviewStatus>("open");
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<ReviewRow>();
  const [notice, setNotice] = useState<string>();
  const sequence = useRef(0);
  const createReviewFocus = useDialogReturnFocus();

  const load = useCallback(async (signal?: AbortSignal) => {
    const current = ++sequence.current;
    if (!mayReadReport && !mayReadReviews) {
      setState("denied");
      return;
    }
    setState("loading");
    setFailure(undefined);
    setReportState("loading");
    const [nextReport, nextReviews] = await Promise.allSettled([
      mayReadReport ? client.report(signal) : Promise.resolve(emptyReport),
      mayReadReviews ? client.reviews(status, signal) : Promise.resolve({ items: [] }),
    ]);
    if (signal?.aborted || current !== sequence.current) return;
    if (nextReport.status === "fulfilled") {
      setReport(nextReport.value);
      setReportState("ready");
    } else {
      setReportState("error");
    }
    if (nextReviews.status === "fulfilled") {
      setReviews(nextReviews.value.items);
      setState("ready");
    } else {
      const next = asFailure(nextReviews.reason);
      setFailure(next);
      setState(next.status === 403 || next.status === 401 ? "denied" : "error");
    }
  }, [client, mayReadReport, mayReadReviews, status]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => { controller.abort(); sequence.current += 1; };
  }, [load]);

  const rows = useMemo<ReviewRow[]>(() => reviews.flatMap((review) => review.items.map((item) => ({ review, item }))), [reviews]);
  const openCount = rows.filter(({ item }) => item.status === "pending").length;
  const openReview = useCallback((row: ReviewRow) => setSelected(row), []);
  const columns = useMemo<ColumnDef<ReviewRow>[]>(() => [
    { id: "identity", header: i18n.text("accessUser"), cell: ({ row }) => <span className="pi-access-subject"><strong>{row.original.item.userId}</strong><small>{row.original.item.reviewId}</small></span> },
    { id: "role", header: i18n.text("accessRole"), cell: ({ row }) => <span className="pi-access-subject"><strong>{row.original.item.roleKey}</strong><small>{row.original.item.roleId}</small></span> },
    { id: "risk", header: i18n.text("accessRisk"), cell: ({ row }) => <Badge tone={riskTone(row.original.item.riskLevel)}>{i18n.text(riskKey(row.original.item.riskLevel))}</Badge> },
    { id: "priority", header: i18n.text("accessPriority"), cell: ({ row }) => <Badge tone={priorityTone(row.original.item.priority)}>{i18n.text(priorityKey(row.original.item.priority))}</Badge> },
    { id: "lastUsed", header: i18n.text("accessLastUsed"), cell: ({ row }) => formatDate(row.original.item.lastUsedAt, i18n) },
    { id: "due", header: i18n.text("accessDue"), cell: ({ row }) => formatDate(row.original.review.dueAt, i18n) },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <Badge tone={row.original.item.status === "pending" ? "warning" : "success"}>{i18n.text(row.original.item.status === "pending" ? "accessPending" : "accessCompleted")}</Badge> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const reviewRow = row.original;
        const actions: RowAction[] = [
          {
            key: "review",
            label: i18n.text(reviewRow.item.status === "pending" ? "accessReview" : "accessDetails"),
            ariaLabel: `${i18n.text("accessReviewItem")}: ${reviewRow.item.userId}`,
            onSelect: () => openReview(reviewRow),
          },
        ];
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, openReview]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(() => rows.slice((safePage - 1) * pageSize, safePage * pageSize), [rows, safePage, pageSize]);
  const table = useReactTable({ data: pageRows, columns, getCoreRowModel: getCoreRowModel() });
  const [issueKey, setIssueKey] = useState<string>();
  const issues = [
    { key: "orphan", label: i18n.text("accessOrphanPermissions"), help: i18n.text("orphanHelp"), entries: report.orphanPermissions },
    { key: "roles", label: i18n.text("accessRolesWithoutMembers"), help: i18n.text("rolesHelp"), entries: report.rolesWithoutMembers },
    { key: "expired", label: i18n.text("accessExpiredEntitlements"), help: i18n.text("expiredHelp"), entries: report.expiredEntitlements },
    { key: "unbound", label: i18n.text("accessUnboundAssignments"), help: i18n.text("unboundHelp"), entries: report.unboundAssignments },
    { key: "drift", label: i18n.text("accessAuthorizationDrift"), help: i18n.text("driftHelp"), entries: report.authorizationDrift },
  ];
  const selectedIssue = issues.find(issue => issue.key === issueKey);

  const created = async () => {
    setCreating(false);
    setStatus("open");
    setNotice(i18n.text("accessReviewCreated"));
    if (status === "open") await load();
  };
  const decided = async (replayed: boolean) => {
    setSelected(undefined);
    setNotice(i18n.text(replayed ? "accessDecisionReplayed" : "accessDecisionSaved"));
    await load();
  };

  return <main className="pi-page" lang={i18n.locale} data-product-list-page>
    <header className="pi-page-header"><PageIntro title={i18n.text("accessTitle")} description={i18n.text("accessDescription")}
          help={i18n.text("accessAuthorityTitle")} scope={i18n.text("tenantScoped")}>
          <p>{i18n.text("accessAuthorityBody")}</p>
        </PageIntro><Button variant="primary" disabled={!mayCreate} onClick={(event) => { createReviewFocus.remember(event.currentTarget); setCreating(true); }} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined}><Plus aria-hidden="true" size={17} />{i18n.text("accessStartReview")}</Button></header>
    {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><Button variant="ghost" aria-label={i18n.text("close")} onClick={() => setNotice(undefined)}>×</Button></div> : null}

    {mayReadReport && reportState === "error" && <div className="pi-inline-error" role="alert">
      {i18n.text("healthUnavailable")} <Button variant="ghost" onClick={() => void load()}>{i18n.text("retry")}</Button>
    </div>}
    {mayReadReport && reportState !== "error" ? <section className="pi-access-health" aria-label={i18n.text("accessHealth")}>
      <div className="pi-access-health-heading"><div><span className="praxis-title"><span>{i18n.text("accessHealth")}</span><praxis-tip label={i18n.text("accessHealth")} text={i18n.text("accessHealthHelp")} /></span><strong>{reportState === "ready" ? issues.reduce((total, issue) => total + issue.entries.length, 0) : "—"}</strong></div></div>
      <div className="pi-access-metrics">{issues.map((issue) => (
        <div key={issue.key}>
          <Button unstyled type="button" disabled={reportState !== "ready"} aria-expanded={issueKey === issue.key}
            aria-controls={issueKey === issue.key ? "access-breakdown" : undefined}
            onClick={() => setIssueKey(issueKey === issue.key ? undefined : issue.key)}>
            <span>{issue.label}</span>
            <strong>{reportState === "loading" ? "—" : issue.entries.length}</strong>
            <ChevronDown size={15} aria-hidden="true" />
          </Button>
        </div>
      ))}</div>
      {selectedIssue && reportState === "ready" && (
        <section id="access-breakdown" aria-label={selectedIssue.label}>
          {selectedIssue.entries.length === 0 ? <p>{i18n.text("noIssues")}</p> : <>
            <p>{selectedIssue.help}</p>
            <ul tabIndex={0} aria-label={selectedIssue.label}>
              {selectedIssue.entries.map((entry, index) => (
                <li key={index}>{typeof entry === "string" ? <code>{entry}</code> : <>
                  {i18n.text("accessUser")} <code>{entry.userId}</code> · {i18n.text("accessRole")} <code>{entry.roleId}</code>
                </>}</li>
              ))}
            </ul>
          </>}
        </section>
      )}
    </section> : null}

    {mayReadReviews || !mayReadReport ? <section className="pi-workspace" aria-label={i18n.text("accessReviews")} data-product-list-primary>
      <div className="pi-toolbar pi-access-toolbar"><label className="pi-filter">
        <span>{i18n.text("accessReviewStatus")}</span>
        <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <SelectOption value="all">{i18n.text("all")}</SelectOption>
          <SelectOption value="open">{i18n.text("accessOpen")}</SelectOption>
          <SelectOption value="completed">{i18n.text("accessCompleted")}</SelectOption>
        </Select>
      </label>{state === "ready" && <span className="pi-current-page">{i18n.text("accessPendingCount", { count: openCount, total: rows.length })}</span>}<Button variant="ghost" onClick={() => void load()} disabled={state === "loading"}><RefreshCw aria-hidden="true" size={16} />{i18n.text("refresh")}</Button></div>
      <div className="pi-table-region" aria-live="polite" aria-busy={state === "loading"}>
        {state === "loading" ? <AccessState title={i18n.text("accessLoading")} /> : null}
        {state === "denied" ? <AccessState kind="error" title={i18n.text("accessForbidden")} body={i18n.text("accessForbiddenBody")} /> : null}
        {state === "error" ? <AccessState kind="error" title={failure && failure.status >= 500 ? i18n.text("reviewsUnavailable") : accessFailure(failure, i18n)} action={<Button onClick={() => void load()}>{i18n.text("retry")}</Button>} /> : null}
        {state === "ready" && rows.length === 0 ? <AccessState title={i18n.text("accessEmptyTitle")} body={i18n.text("accessEmptyBody")} /> : null}
        {state === "ready" && rows.length > 0 ? <><table className="pi-table pi-access-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.item.reviewItemId}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-mobile-list">{pageRows.map((row) => <Button className="pi-mobile-card pi-access-mobile-card" key={row.item.reviewItemId} onClick={() => openReview(row)}><span><strong>{row.item.userId}</strong><Badge tone={priorityTone(row.item.priority)}>{i18n.text(priorityKey(row.item.priority))}</Badge></span><small>{row.item.roleKey} · {i18n.text(riskKey(row.item.riskLevel))}</small><small>{i18n.text("accessDue")}: {formatDate(row.review.dueAt, i18n)}</small></Button>)}</div></> : null}
      </div>
      {state === "ready" ? <PaginationBar page={safePage} pageSize={pageSize} itemCount={pageRows.length} total={rows.length} hasPrevious={safePage > 1} hasNext={safePage < totalPages} i18n={i18n} onPrevious={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => Math.min(totalPages, p + 1))} onPageSizeChange={(next) => { setPageSize(next); setPage(1); }} /> : null}
    </section> : null}
    <CreateReviewDialog open={creating} client={client} i18n={i18n} onClose={() => setCreating(false)} onCreated={created} onCloseAutoFocus={createReviewFocus.restore} />
    {selected ? <ReviewDrawer host={host} key={selected.item.reviewItemId} row={selected} client={client} i18n={i18n} mayDecide={mayDecide} onClose={() => setSelected(undefined)} onDecided={decided} /> : null}
  </main>;
}

function CreateReviewDialog({ open, client, i18n, onClose, onCreated, onCloseAutoFocus }: { open: boolean; client: AccessPolicyClient; i18n: Translator; onClose(): void; onCreated(): Promise<void>; onCloseAutoFocus(event: Event): void }) {
  const now = Date.now();
  const [periodStart, setPeriodStart] = useState(localDateTime(now - 30 * 86_400_000));
  const [periodEnd, setPeriodEnd] = useState(localDateTime(now));
  const [dueAt, setDueAt] = useState(localDateTime(now + 7 * 86_400_000));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const start = new Date(periodStart).getTime(); const end = new Date(periodEnd).getTime(); const due = new Date(dueAt).getTime();
    if (![start, end, due].every(Number.isFinite) || start >= end || due < end) { setError(i18n.text("accessPeriodInvalid")); return; }
    setBusy(true); setError(undefined);
    try { await client.create({ periodStart: start, periodEnd: end, dueAt: due }); await onCreated(); } catch (cause) { setError(accessFailure(asFailure(cause), i18n)); } finally { setBusy(false); }
  };
  return <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>{open ? <DialogContent editor="create" title={i18n.text("accessStartReview")} description={i18n.text("accessStartReviewHelp")} closeLabel={i18n.text("close")} onCloseAutoFocus={onCloseAutoFocus}><form className="pi-form pi-dialog-editor-form" onSubmit={submit}><div className="pi-dialog-scroll" data-product-list-editor-scroll><Field label={i18n.text("accessPeriodStart")} htmlFor="access-period-start"><Input id="access-period-start" type="datetime-local" required value={periodStart} onChange={(event) => setPeriodStart(event.target.value)} /></Field><Field label={i18n.text("accessPeriodEnd")} htmlFor="access-period-end"><Input id="access-period-end" type="datetime-local" required value={periodEnd} onChange={(event) => setPeriodEnd(event.target.value)} /></Field><Field label={i18n.text("accessDue")} htmlFor="access-due"><Input id="access-due" type="datetime-local" required value={dueAt} onChange={(event) => setDueAt(event.target.value)} /></Field>{error ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={16} />{error}</div> : null}</div><div className="pi-dialog-actions" data-product-list-editor-actions><Button data-product-list-editor-cancel type="button" onClick={onClose}>{i18n.text("cancel")}</Button><Button data-product-list-editor-submit type="submit" variant="primary" disabled={busy}>{busy ? i18n.text("accessCreating") : i18n.text("accessCreate")}</Button></div></form></DialogContent> : null}</Dialog>;
}

function ReviewDrawer({ host, row, client, i18n, mayDecide, onClose, onDecided }: {
  host: PraxisIdentityHost; row: ReviewRow; client: AccessPolicyClient; i18n: Translator; mayDecide: boolean;
  onClose(): void; onDecided(replayed: boolean): Promise<void>;
}) {
  const [decision, setDecision] = useState<AccessReviewDecision>("keep");
  const [reason, setReason] = useState("");
  const [replacementRoleId, setReplacementRoleId] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [pending, setPending] = useState<{ input: DecideAccessReviewInput; key: string }>();
  const [challenge, setChallenge] = useState<AccessReviewChallenge>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [confirmationError, setConfirmationError] = useState<string>();
  const previousKeep = useRef<{ reason: string; version: number; key: string }>(undefined);
  const submitting = useRef(false);
  const verificationInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (challenge) verificationInput.current?.focus();
  }, [challenge]);

  const invalid = !validReason(reason) ||
    (decision === "reduce_scope" && !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(replacementRoleId.trim())) ||
    (decision === "set_expiry" && (!expiresAt || new Date(expiresAt).getTime() <= Date.now()));

  const closeConfirmation = () => {
    setPending(undefined);
    setChallenge(undefined);
    setCode("");
    setConfirmationError(undefined);
  };

  const withSubmission = async (action: () => Promise<void>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      await action();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (invalid || submitting.current) return;
    const input: DecideAccessReviewInput = {
      decision,
      reason: reason.trim(),
      expectedVersion: row.item.version,
      ...(decision === "reduce_scope" ? { replacementRoleId: replacementRoleId.trim() } : {}),
      ...(decision === "set_expiry" ? { expiresAt: new Date(expiresAt).getTime() } : {}),
    };
    setError(undefined);
    if (decision !== "keep") {
      setPending({ input, key: newAccessReviewDecisionKey() });
      return;
    }
    if (previousKeep.current?.reason !== input.reason || previousKeep.current.version !== input.expectedVersion) {
      previousKeep.current = { reason: input.reason, version: input.expectedVersion, key: newAccessReviewDecisionKey() };
    }
    const key = previousKeep.current.key;
    await withSubmission(async () => {
      try {
        const result = await client.decide(row.item.reviewItemId, input, { idempotencyKey: key });
        await onDecided(result.replayed);
      } catch (cause) {
        setError(accessFailure(asFailure(cause), i18n));
      }
    });
  };

  const confirm = async (event: FormEvent) => {
    event.preventDefault();
    if (!pending || submitting.current) return;
    if (challenge && !/^[0-9]{6}$/.test(code)) return;
    const snapshot = pending;
    setConfirmationError(undefined);
    if (challenge && challenge.expiresAt <= Date.now()) {
      setChallenge(undefined);
      setCode("");
      setConfirmationError(i18n.text("accessAssuranceExpired"));
      return;
    }
    await withSubmission(async () => {
      if (!challenge) {
        try {
          setChallenge(await client.beginDecision(row.item.reviewItemId, snapshot.input, snapshot.key));
        } catch (cause) {
          setConfirmationError(accessFailure(asFailure(cause), i18n));
        }
        return;
      }
      const verification = { state: challenge.state, code };
      setCode("");
      try {
        const result = await client.decide(row.item.reviewItemId, snapshot.input, { idempotencyKey: snapshot.key, verification });
        closeConfirmation();
        await onDecided(result.replayed);
      } catch (cause) {
        const failure = asFailure(cause);
        if (failure.status === 409 || failure.status === 412) {
          closeConfirmation();
          setError(accessFailure(failure, i18n));
          return;
        }
        if (failure.code !== "access_review_assurance_required") setChallenge(undefined);
        setConfirmationError(accessFailure(failure, i18n));
      }
    });
  };

  const confirmedDecision = pending?.input.decision;
  const abnormal = row.item.permissionStates.filter((permission) => permission.state !== "active" || !permission.enabled);
  return (
    <Dialog open onOpenChange={(value) => { if (!value && !submitting.current && !pending) onClose(); }}>
      <DialogContent kind="drawer" title={i18n.text("accessReviewItem")} description={`${row.item.userId} · ${row.item.roleKey}`} closeLabel={i18n.text("close")}>
        <div className="pi-drawer-body pi-access-details">
          <div className="pi-access-facts">
            <Fact label={i18n.text("accessRisk")} value={i18n.text(riskKey(row.item.riskLevel))} />
            <Fact label={i18n.text("accessPriority")} value={i18n.text(priorityKey(row.item.priority))} />
            <Fact label={i18n.text("accessLastUsed")} value={formatDate(row.item.lastUsedAt, i18n)} />
            <Fact label={i18n.text("accessDue")} value={formatDate(row.review.dueAt, i18n)} />
          </div>
          <section className="pi-access-evidence">
            <h3>{i18n.text("accessEvidence")}</h3>
            {row.item.priorityReasons.length ? <ul>{row.item.priorityReasons.map((value) => <li key={value}>{priorityReason(value, i18n)}</li>)}</ul> : <p>{i18n.text("accessNoPriorityReasons")}</p>}
            <div className="pi-access-permissions">
              <span>{i18n.text("accessPermissionSummary", { total: row.item.permissionStates.length, abnormal: abnormal.length })}</span>
              {abnormal.slice(0, 12).map((permission) => <code key={permission.permissionKey}>{permission.permissionKey} · {permission.state}</code>)}
            </div>
          </section>
          {row.item.status === "pending" && mayDecide ? (
            <form className="pi-form" onSubmit={save}>
              <Field label={i18n.text("accessDecision")} htmlFor="access-decision">
                <Select id="access-decision" value={decision} onChange={(event) => setDecision(event.target.value as AccessReviewDecision)}>
                  <SelectOption value="keep">{i18n.text("accessKeep")}</SelectOption>
                  <SelectOption value="revoke">{i18n.text("accessRevoke")}</SelectOption>
                  <SelectOption value="reduce_scope">{i18n.text("accessReduceScope")}</SelectOption>
                  <SelectOption value="set_expiry">{i18n.text("accessSetExpiry")}</SelectOption>
                </Select>
              </Field>
              {decision === "reduce_scope" ? <Field label={i18n.text("accessReplacementRole")} htmlFor="access-replacement-role"><praxis-choice config={{
                inputId: "access-replacement-role", label: i18n.text("accessReplacementRole"), value: replacementRoleId,
                onPick: setReplacementRoleId, custom: !host.hasCapability(rolePermissions.search),
                load: host.hasCapability(rolePermissions.search) ? async signal => (await roleOptions(roleClient(host), signal))
                  .filter(role => role.status === "active" && role.assignmentMode === "manual" && role.roleId !== row.item.roleId)
                  .map(role => ({ value: role.roleId, label: role.label, detail: role.key + " · " + i18n.text(riskKey(role.riskLevel)) })) : undefined,
              }} /></Field> : null}
              {decision === "set_expiry" ? <Field label={i18n.text("accessExpiry")} htmlFor="access-expiry"><Input id="access-expiry" type="datetime-local" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} /></Field> : null}
              <Field label={i18n.text("businessReason")} help={i18n.text("accessReasonHelp")} htmlFor="access-reason"><Textarea id="access-reason" maxLength={2000} value={reason} onChange={(event) => setReason(event.target.value)} /></Field>
              {error ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={16} />{error}</div> : null}
              <div className="pi-dialog-actions">
                <Button type="button" onClick={onClose} disabled={busy}>{i18n.text("cancel")}</Button>
                <Button type="submit" variant={decision === "keep" ? "primary" : "danger"} disabled={invalid || busy}>
                  {i18n.text(busy ? "accessSubmitting" : "accessSubmitDecision")}
                </Button>
              </div>
            </form>
          ) : <div className="pi-access-readonly"><ShieldCheck aria-hidden="true" size={17} />{i18n.text(row.item.status === "completed" ? "accessAlreadyDecided" : "accessDecisionForbidden")}</div>}
        </div>
        <AlertDialog open={pending !== undefined} onOpenChange={(value) => { if (!value && !submitting.current) closeConfirmation(); }}>
          {pending ? (
            <AlertDialogContent title={i18n.text("accessConfirmDecision")}
              description={i18n.text(confirmedDecision === "revoke" ? "accessConfirmRevoke" : confirmedDecision === "reduce_scope" ? "accessConfirmReduce" : "accessConfirmExpiry")}>
              <form className="pi-form" onSubmit={confirm}>
                <div className="pi-access-confirm"><strong>{row.item.userId}</strong><span>{row.item.roleKey}</span><p>{pending.input.reason}</p></div>
                {challenge ? (
                  <Field label={i18n.text("accessAssuranceCode")} htmlFor="access-assurance-code"
                    help={challenge.maskedDestination ? i18n.text("accessAssuranceDestination", { destination: challenge.maskedDestination }) : i18n.text("accessAssuranceHint")}>
                    <Input ref={verificationInput} id="access-assurance-code" inputMode="numeric" autoComplete="one-time-code"
                      maxLength={6} value={code} disabled={busy} onChange={(event) => setCode(event.target.value)} />
                  </Field>
                ) : null}
                {confirmationError ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={16} />{confirmationError}</div> : null}
                <div className="pi-dialog-actions">
                  <AlertDialogCancel asChild><Button type="button" disabled={busy}>{i18n.text("cancel")}</Button></AlertDialogCancel>
                  {challenge ? (
                    <Button type="button" variant="ghost" disabled={busy} onClick={() => {
                      setChallenge(undefined); setCode(""); setConfirmationError(undefined);
                    }}>{i18n.text("accessAssuranceRestart")}</Button>
                  ) : null}
                  <Button type="submit" variant="danger" disabled={busy || (challenge !== undefined && !/^[0-9]{6}$/.test(code))}>
                    {i18n.text(busy ? "accessSubmitting" : challenge ? "accessAssuranceApply" : "accessAssuranceStart")}
                  </Button>
                </div>
              </form>
            </AlertDialogContent>
          ) : null}
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}

function AccessState({ kind = "empty", title, body, action }: { kind?: "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) { return <div className={`pi-state pi-state--${kind}`} role={kind === "error" ? "alert" : "status"}>{kind === "error" ? <ShieldAlert aria-hidden="true" size={26} /> : <ShieldCheck aria-hidden="true" size={26} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>; }
function Fact({ label, value }: { label: string; value: string }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function asFailure(error: unknown): ApiFailure { return error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"); }
function validReason(value: string): boolean { const text = value.trim(); return text.length >= 3 && text.length <= 2_000 && !/[<>\r\n]/.test(text); }
function localDateTime(value: number): string { const date = new Date(value); return new Date(value - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); }
function formatDate(value: number | undefined, i18n: Translator): string { return value === undefined ? "—" : i18n.date(value); }
function riskTone(value: AccessReviewItem["riskLevel"]): "neutral" | "warning" | "danger" { return value === "privileged" ? "danger" : value === "elevated" ? "warning" : "neutral"; }
function priorityTone(value: AccessReviewItem["priority"]): "neutral" | "warning" | "danger" { return value === "critical" ? "danger" : value === "high" ? "warning" : "neutral"; }
function riskKey(value: AccessReviewItem["riskLevel"]): "riskNormal" | "riskElevated" | "riskPrivileged" { return ({ normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" } as const)[value]; }
function priorityReason(value: string, i18n: Translator): string {
  switch (value) {
    case "privileged": return i18n.text("accessReasonPrivileged");
    case "elevated": return i18n.text("accessReasonElevated");
    case "long_unused": return i18n.text("accessReasonUnused");
    case "never_used": return i18n.text("accessReasonNeverUsed");
    default: return value;
  }
}
function priorityKey(value: AccessReviewItem["priority"]): "accessPriorityNormal" | "accessPriorityHigh" | "accessPriorityCritical" { return ({ normal: "accessPriorityNormal", high: "accessPriorityHigh", critical: "accessPriorityCritical" } as const)[value]; }
function accessFailure(error: ApiFailure | undefined, i18n: Translator): string {
  if (!error) return i18n.text("accessGenericError");
  switch (error.code) {
    case "access_review_assurance_required": return i18n.text("accessAssuranceRejected");
    case "access_review_assurance_factor_required": return i18n.text("accessAssuranceFactorRequired");
    case "access_review_assurance_unavailable": return i18n.text("accessAssuranceUnavailable");
  }
  if (error.status === 401) return i18n.text("memberSessionExpired");
  if (error.status === 403) return i18n.text("accessForbidden");
  if (error.status === 409 || error.status === 412) return i18n.text("accessConflict");
  if (error.status === 413) return i18n.text("accessTooLarge");
  return i18n.text("accessGenericError");
}
