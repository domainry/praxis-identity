import { actorChoices } from "./choices";
import { serviceAccountPermissions } from "./project-client";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, ArrowRight, Bot, Link2, Plus, RefreshCw, Search, ShieldCheck, ShieldX, Workflow } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, Badge, Button, DEFAULT_PAGE_SIZE, Dialog, DialogContent, Field, Input, PaginationBar, RowActions, Select, SelectOption, Textarea, type PageSizeOption, type RowAction,
} from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure, resourceDelegationClient, resourceDelegationPermissions, type CreateResourceDelegationInput,
  type DelegationAttempt, type DelegationChallenge, type ResourceDelegation, type ResourceDelegationPurpose,
} from "./project-client";

type LoadState = "loading" | "ready" | "denied" | "error";
type VisibleStatus = "all" | "active" | "expired" | "revoked";

export function ResourceDelegationsPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => resourceDelegationClient(host), [host]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [items, setItems] = useState<ResourceDelegation[]>([]);
  const [nextCursor, setNextCursor] = useState<string>();
  const [cursorTrail, setCursorTrail] = useState<Array<string | undefined>>([undefined]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VisibleStatus>("all");
  const [selected, setSelected] = useState<ResourceDelegation>();
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<ResourceDelegation>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const [notice, setNotice] = useState<string>();
  const sequence = useRef(0);
  const mayRead = host.hasCapability(resourceDelegationPermissions.read);
  const mayCreate = host.hasCapability(resourceDelegationPermissions.create);
  const mayRevoke = host.hasCapability(resourceDelegationPermissions.revoke);

  const load = useCallback(async (cursor = cursorTrail[pageIndex], limit = pageSize) => {
    const current = ++sequence.current;
    setFailure(undefined);
    setLoadState("loading");
    if (!mayRead) { setLoadState("denied"); return; }
    try {
      const page = await client.list(cursor, limit);
      if (current !== sequence.current) return;
      setItems(page.items);
      setNextCursor(page.nextCursor);
      setLoadState("ready");
    } catch (cause) {
      if (current !== sequence.current) return;
      const error = asFailure(cause);
      setFailure(error);
      setLoadState(error.status === 403 ? "denied" : "error");
    }
  }, [client, cursorTrail, mayRead, pageIndex, pageSize]);

  useEffect(() => { void load(); return () => { sequence.current += 1; }; }, [load]);

  const create = async (input: CreateResourceDelegationInput, attempt: DelegationAttempt) => {
    setBusy(true); setFailure(undefined);
    try {
      const created = await client.create(input, attempt);
      setCreateOpen(false);
      setSelected(created);
      setNotice(i18n.text("delegationCreateSuccess"));
      setCursorTrail([undefined]);
      setPageIndex(0);
      await load(undefined);
    } catch (cause) {
      const error = asFailure(cause);
      setFailure(error);
      throw error;
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (target: ResourceDelegation, reason: string, attempt: DelegationAttempt) => {
    setBusy(true); setFailure(undefined);
    try {
      await client.revoke({ delegationId: target.delegationId, expectedRevision: target.revision, reason }, attempt);
      setRevokeTarget(undefined);
      setSelected(undefined);
      setNotice(i18n.text("delegationRevokeSuccess"));
      await load();
    } catch (cause) {
      setFailure(asFailure(cause));
      throw cause;
    } finally {
      setBusy(false);
    }
  };

  const now = Date.now();
  const visible = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(i18n.locale);
    return items.filter((item) => {
      const state = effectiveStatus(item, now);
      return (status === "all" || state === status) && (!query || [
        item.actorApplicationKey, item.workspaceId, item.delegationId, item.purpose,
      ].some((value) => value.toLocaleLowerCase(i18n.locale).includes(query)));
    });
  }, [i18n.locale, items, now, search, status]);

  const openDelegation = useCallback((item: ResourceDelegation) => setSelected(item), []);
  const columns = useMemo<ColumnDef<ResourceDelegation>[]>(() => [
    { accessorKey: "actorApplicationKey", header: i18n.text("delegationActor"), cell: ({ row }) => <span className="pi-delegation-actor"><i aria-hidden="true"><Bot size={16} /></i><span><strong>{row.original.actorApplicationKey}</strong><small>{i18n.text("delegationServiceActor")}</small></span></span> },
    { accessorKey: "workspaceId", header: i18n.text("delegationWorkspace"), cell: ({ getValue }) => <code className="pi-code">{String(getValue())}</code> },
    { accessorKey: "purpose", header: i18n.text("delegationPurpose"), cell: ({ getValue }) => i18n.text(purposeKey(getValue() as ResourceDelegationPurpose)) },
    { id: "scope", header: i18n.text("delegationAccess"), cell: ({ row }) => <code className="pi-code pi-delegation-capability">{row.original.resource}:{row.original.action}</code> },
    { accessorKey: "expiresAtMillis", header: i18n.text("delegationExpires"), cell: ({ getValue }) => <span className="pi-date">{i18n.date(Number(getValue()))}</span> },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <DelegationStatus item={row.original} now={now} i18n={i18n} /> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const item = row.original;
        const actions: RowAction[] = [
        ];
        if (effectiveStatus(item, now) === "active" && mayRevoke) {
          actions.push({
            key: "revoke",
            label: i18n.text("rowActionRevoke"),
            danger: true,
            disabled: busy,
            onSelect: () => setRevokeTarget(item),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [busy, i18n, mayRevoke, now, openDelegation]);
  const table = useReactTable({ data: visible, columns, getCoreRowModel: getCoreRowModel() });

  const nextPage = () => {
    if (!nextCursor) return;
    const nextIndex = pageIndex + 1;
    setCursorTrail((trail) => [...trail.slice(0, nextIndex), nextCursor]);
    setPageIndex(nextIndex);
  };

  return <main className="pi-page pi-delegation-page" lang={i18n.locale}>
    <header className="pi-page-header"><PageIntro title={i18n.text("delegationsTitle")} description={i18n.text("delegationsDescription")}
          help={i18n.text("delegationAuthorityTitle")} scope={i18n.text("delegationTemporaryOnly")}>
          <p>{i18n.text("delegationAuthorityBody")}</p>
        <section className="pi-delegation-chain" aria-label={i18n.text("delegationBoundaryTitle")}>
      <span><Bot size={16} />{i18n.text("delegationServiceAccount")}</span><ArrowRight size={15} aria-hidden="true" />
      <span><Link2 size={16} />{i18n.text("delegationSingleWorkspace")}</span><ArrowRight size={15} aria-hidden="true" />
      <span><Workflow size={16} />{i18n.text("delegationOperate")}</span>
      <small>{i18n.text("delegationBoundaryBody")}</small>
    </section>
        </PageIntro><Button variant="primary" disabled={!mayCreate || busy} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined} onClick={() => setCreateOpen(true)}><Plus size={17} />{i18n.text("delegationCreate")}</Button></header>
        {notice ? <div className="pi-notice pi-notice--success" role="status"><ShieldCheck size={18} /><span>{notice}</span><Button variant="ghost" aria-label={i18n.text("close")} onClick={() => setNotice(undefined)}>×</Button></div> : null}
    {failure && loadState === "ready" ? <div className="pi-inline-error" role="alert"><AlertTriangle size={17} />{delegationFailure(failure, i18n)}</div> : null}
    <section className="pi-workspace" aria-label={i18n.text("delegationsTitle")}>
      <div className="pi-toolbar">
        <label className="pi-search"><Search size={16} aria-hidden="true" /><span className="pi-sr-only">{i18n.text("delegationSearchLabel")}</span><Input unstyled value={search} onChange={(event) => setSearch(event.target.value)} placeholder={i18n.text("delegationSearchPlaceholder")} /></label>
        <label className="pi-filter"><span>{i18n.text("statusFilter")}</span><Select value={status} onChange={(event) => setStatus(event.target.value as VisibleStatus)}><SelectOption value="all">{i18n.text("allStatuses")}</SelectOption><SelectOption value="active">{i18n.text("active")}</SelectOption><SelectOption value="expired">{i18n.text("expired")}</SelectOption><SelectOption value="revoked">{i18n.text("revoked")}</SelectOption></Select></label>
        <span className="pi-current-page">{i18n.text("delegationVisibleCount", { visible: visible.length, loaded: items.length })}</span>
        <Button variant="ghost" onClick={() => void load()} disabled={loadState === "loading"}><RefreshCw size={16} />{i18n.text("refresh")}</Button>
      </div>
      <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
        {loadState === "loading" ? <DelegationState title={i18n.text("delegationLoading")} /> : null}
        {loadState === "denied" ? <DelegationState tone="error" title={i18n.text("delegationForbidden")} body={i18n.text("delegationForbiddenBody")} /> : null}
        {loadState === "error" ? <DelegationState tone="error" title={delegationFailure(failure, i18n)} action={<Button onClick={() => void load()}>{i18n.text("retry")}</Button>} /> : null}
        {loadState === "ready" && items.length === 0 ? <DelegationState title={i18n.text("delegationEmptyTitle")} body={i18n.text("delegationEmptyBody")} action={mayCreate ? <Button variant="primary" onClick={() => setCreateOpen(true)}>{i18n.text("delegationCreate")}</Button> : undefined} /> : null}
        {loadState === "ready" && items.length > 0 && visible.length === 0 ? <DelegationState title={i18n.text("delegationNoMatchesTitle")} body={i18n.text("delegationNoMatchesBody")} /> : null}
        {loadState === "ready" && visible.length > 0 ? <><table className="pi-table pi-delegation-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.delegationId} tabIndex={0} onClick={() => setSelected((current) => (current?.delegationId === row.original.delegationId ? undefined : row.original))} onKeyDown={(event) => { if (event.key === "Enter") setSelected((current) => (current?.delegationId === row.original.delegationId ? undefined : row.original)); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-mobile-list">{visible.map((item) => <Button className="pi-mobile-card pi-delegation-mobile-card" key={item.delegationId} onClick={() => setSelected(item)}><span><strong>{item.actorApplicationKey}</strong><DelegationStatus item={item} now={now} i18n={i18n} /></span><small>{item.workspaceId}</small><small>{i18n.text(purposeKey(item.purpose))}</small></Button>)}</div></> : null}
      </div>
      {loadState === "ready" ? (
        <PaginationBar
          page={pageIndex + 1}
          pageSize={pageSize}
          itemCount={visible.length}
          hasPrevious={pageIndex > 0}
          hasNext={Boolean(nextCursor)}
          i18n={i18n}
          onPrevious={() => setPageIndex((value) => Math.max(0, value - 1))}
          onNext={nextPage}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCursorTrail([undefined]);
            setPageIndex(0);
          }}
        />
      ) : null}
    </section>
    {createOpen ? <CreateDelegationDialog host={host} busy={busy} i18n={i18n} onClose={() => setCreateOpen(false)} onBegin={client.beginCreate} onCreate={create} /> : null}
    <DelegationDrawer item={selected} now={now} mayRevoke={mayRevoke} busy={busy} i18n={i18n} onClose={() => setSelected(undefined)} onRevoke={setRevokeTarget} />
    {revokeTarget ? <RevokeDelegationDialog key={revokeTarget.delegationId} item={revokeTarget} busy={busy} i18n={i18n}
      onClose={() => setRevokeTarget(undefined)} onBegin={(reason, key) => client.beginRevoke({ delegationId: revokeTarget.delegationId, expectedRevision: revokeTarget.revision, reason }, key)} onRevoke={revoke} /> : null}
  </main>;
}

function CreateDelegationDialog({ host, busy, i18n, onClose, onBegin, onCreate }: { host: PraxisIdentityHost; busy: boolean; i18n: Translator; onClose(): void;
  onBegin(input: CreateResourceDelegationInput, key: string): Promise<DelegationChallenge>;
  onCreate(input: CreateResourceDelegationInput, attempt: DelegationAttempt): Promise<void> }) {
  const [actor, setActor] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [purpose, setPurpose] = useState<ResourceDelegationPurpose>("agent_execution");
  const [expires, setExpires] = useState(() => localDateTime(Date.now() + 24 * 60 * 60 * 1000));
  const [reason, setReason] = useState("");
  const [invalid, setInvalid] = useState(false);
  const assurance = useDelegationAssurance<CreateResourceDelegationInput>();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (assurance.pending) { await assurance.verify(onCreate); return; }
    const expiresAtMillis = new Date(expires).getTime();
    if (!validIdentifier(actor) || !validIdentifier(workspace) || !validReason(reason) || !Number.isSafeInteger(expiresAtMillis) ||
        expiresAtMillis < Date.now() + 5 * 60 * 1000 || expiresAtMillis > Date.now() + 90 * 24 * 60 * 60 * 1000) { setInvalid(true); return; }
    setInvalid(false);
    await assurance.begin({ actorApplicationKey: actor, workspaceId: workspace, purpose, expiresAtMillis, reason }, onBegin);
  };
  const submitting = busy || assurance.busy;
  return <Dialog open onOpenChange={(value) => { if (!value && !submitting) onClose(); }}><DialogContent title={i18n.text("delegationCreateTitle")} description={i18n.text("delegationCreateDescription")} closeLabel={i18n.text("close")}>
    <form className="pi-form" onSubmit={submit}>
      <fieldset className="pi-delegation-fields" disabled={submitting || Boolean(assurance.pending)}>
      <div className="pi-form-grid">
        <Field label={i18n.text("delegationActor")} help={i18n.text("delegationActorHelp")} htmlFor="delegation-actor"><praxis-choice config={{ inputId: "delegation-actor", label: i18n.text("delegationActor"), value: actor, onPick: setActor,
          emptyText: host.hasCapability(serviceAccountPermissions.search) ? i18n.text("noActiveActors") : undefined,
          load: host.hasCapability(serviceAccountPermissions.search) ? signal => actorChoices(host, signal) : undefined,
          custom: !host.hasCapability(serviceAccountPermissions.search) }} /></Field>
        <Field label={i18n.text("delegationWorkspace")} help={i18n.text("delegationWorkspaceHelp")} htmlFor="delegation-workspace"><praxis-choice config={{ inputId: "delegation-workspace", label: i18n.text("delegationWorkspace"), value: workspace,
          onPick: setWorkspace, emptyText: host.choices?.workspaces ? i18n.text("noOwnedWorkspaces") : undefined,
          load: host.choices?.workspaces, custom: !host.choices?.workspaces }} /></Field>
        <Field label={i18n.text("delegationPurpose")} help={i18n.text("delegationPurposeHelp")} htmlFor="delegation-purpose"><Select id="delegation-purpose" value={purpose} onChange={(event) => setPurpose(event.target.value as ResourceDelegationPurpose)}><SelectOption value="agent_execution">{i18n.text("delegationPurposeAgent")}</SelectOption><SelectOption value="automation_execution">{i18n.text("delegationPurposeAutomation")}</SelectOption><SelectOption value="integration_execution">{i18n.text("delegationPurposeIntegration")}</SelectOption></Select></Field>
        <Field label={i18n.text("delegationExpires")} help={i18n.text("delegationExpiresHelp")} htmlFor="delegation-expires"><Input id="delegation-expires" type="datetime-local" value={expires} min={localDateTime(Date.now() + 5 * 60 * 1000)} max={localDateTime(Date.now() + 90 * 24 * 60 * 60 * 1000)} onChange={(event) => setExpires(event.target.value)} /></Field>
      </div>
      <Field label={i18n.text("operationReason")} help={i18n.text("delegationReasonHelp")} htmlFor="delegation-reason"><Textarea id="delegation-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={512} /></Field>
      </fieldset>
      <div className="pi-delegation-impact"><span className="praxis-title"><span>{i18n.text("delegationGrantPreview")}</span><praxis-tip label={i18n.text("delegationGrantPreview")} text={i18n.text("delegationGrantPreviewHelp")} /></span><div><code>{actor || i18n.text("delegationServiceAccount")}</code><ArrowRight size={14} /><code>{workspace || i18n.text("delegationSingleWorkspace")}</code></div><strong>praxis-control · runtime_workspace:operate</strong></div>
      {invalid ? <div className="pi-inline-error" role="alert"><AlertTriangle size={17} />{i18n.text("delegationInvalidForm")}</div> : null}
      <DelegationVerification assurance={assurance} id="delegation-create-code" i18n={i18n} />
      <div className="pi-dialog-actions"><Button type="button" disabled={submitting} onClick={onClose}>{i18n.text("cancel")}</Button>
        <Button type="submit" variant="primary" disabled={submitting || Boolean(assurance.pending && !otpCode.test(assurance.code))}>
          {submitting ? i18n.text("delegationCreating") : i18n.text(assurance.pending ? "delegationConfirmCreate" : "delegationContinueVerification")}
        </Button></div>
    </form>
  </DialogContent></Dialog>;
}

function DelegationDrawer({ item, now, mayRevoke, busy, i18n, onClose, onRevoke }: { item?: ResourceDelegation; now: number; mayRevoke: boolean; busy: boolean; i18n: Translator; onClose(): void; onRevoke(item: ResourceDelegation): void }) {
  if (!item) return <Dialog open={false}><></></Dialog>;
  const revocable = effectiveStatus(item, now) === "active";
  return <Dialog open onOpenChange={(value) => { if (!value) onClose(); }}><DialogContent kind="drawer" title={i18n.text("delegationDetails")} description={item.actorApplicationKey} closeLabel={i18n.text("close")}>
    <div className="pi-drawer-body pi-delegation-drawer"><DelegationStatus item={item} now={now} i18n={i18n} /><div className="pi-detail-grid"><Detail label={i18n.text("delegationId")} value={item.delegationId} code /><Detail label={i18n.text("delegationActor")} value={item.actorApplicationKey} code /><Detail label={i18n.text("delegationWorkspace")} value={item.workspaceId} code /><Detail label={i18n.text("delegationPurpose")} value={i18n.text(purposeKey(item.purpose))} /><Detail label={i18n.text("delegationAudience")} value={item.audience} code /><Detail label={i18n.text("delegationAccess")} value={`${item.resource}:${item.action}`} code /><Detail label={i18n.text("delegationExpires")} value={i18n.date(item.expiresAtMillis)} /><Detail label={i18n.text("created")} value={i18n.date(item.createdAtMillis)} /><Detail label={i18n.text("updated")} value={i18n.date(item.updatedAtMillis)} /><Detail label={i18n.text("delegationRevision")} value={String(item.revision)} code /></div><div className="pi-device-boundary"><ShieldCheck size={18} /><p>{i18n.text("delegationDrawerBoundary")}</p></div></div>
    {revocable ? <div className="pi-drawer-actions"><Button variant="danger" disabled={!mayRevoke || busy} title={!mayRevoke ? i18n.text("permissionDeniedAction") : undefined} onClick={() => onRevoke(item)}><ShieldX size={16} />{i18n.text("delegationRevoke")}</Button></div> : null}
  </DialogContent></Dialog>;
}

function RevokeDelegationDialog({ item, busy, i18n, onClose, onBegin, onRevoke }: { item: ResourceDelegation; busy: boolean; i18n: Translator;
  onClose(): void; onBegin(reason: string, key: string): Promise<DelegationChallenge>; onRevoke(item: ResourceDelegation, reason: string, attempt: DelegationAttempt): Promise<void> }) {
  const [reason, setReason] = useState("");
  const assurance = useDelegationAssurance<string>();
  const submitting = busy || assurance.busy;
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (assurance.pending) void assurance.verify((snapshot, attempt) => onRevoke(item, snapshot, attempt));
    else if (validReason(reason)) void assurance.begin(reason, onBegin);
  };
  return <AlertDialog open onOpenChange={(open) => { if (!open && !submitting) onClose(); }}>
    <AlertDialogContent title={i18n.text("delegationRevokeTitle")} description={i18n.text("delegationRevokeDescription")}>
      <form className="pi-form" onSubmit={submit}>
        <div className="pi-delegation-revoke-impact"><span>{i18n.text("delegationActor")}</span><code>{item.actorApplicationKey}</code>
          <span>{i18n.text("delegationWorkspace")}</span><code>{item.workspaceId}</code><p>{i18n.text("delegationRevokeImpact")}</p></div>
        <Field label={i18n.text("operationReason")} help={i18n.text("delegationReasonHelp")} htmlFor="delegation-revoke-reason">
          <Textarea id="delegation-revoke-reason" value={reason} disabled={submitting || Boolean(assurance.pending)} onChange={(event) => setReason(event.target.value)} maxLength={512} />
        </Field>
        <DelegationVerification assurance={assurance} id="delegation-revoke-code" i18n={i18n} />
        <div className="pi-dialog-actions"><AlertDialogCancel asChild><Button type="button" disabled={submitting}>{i18n.text("cancel")}</Button></AlertDialogCancel>
          <Button type="submit" variant="danger" disabled={submitting || !validReason(reason) || Boolean(assurance.pending && !otpCode.test(assurance.code))}>
            {submitting ? i18n.text("delegationRevoking") : i18n.text(assurance.pending ? "delegationConfirmRevoke" : "delegationContinueVerification")}
          </Button></div>
      </form>
    </AlertDialogContent>
  </AlertDialog>;
}

const otpCode = /^[0-9]{6}$/;

function useDelegationAssurance<T>() {
  const [pending, setPending] = useState<{ action: T; key: string; challenge: DelegationChallenge }>();
  const [code, setCode] = useState("");
  const [failure, setFailure] = useState<ApiFailure>();
  const [busy, setBusy] = useState(false);
  const reset = () => { setPending(undefined); setCode(""); setFailure(undefined); };
  const begin = async (action: T, request: (action: T, key: string) => Promise<DelegationChallenge>) => {
    setBusy(true); setFailure(undefined);
    try {
      const key = crypto.randomUUID();
      const challenge = await request(action, key);
      setPending({ action, key, challenge });
    } catch (cause) { setFailure(asFailure(cause)); }
    finally { setBusy(false); }
  };
  const verify = async (submit: (action: T, attempt: DelegationAttempt) => Promise<void>) => {
    if (!pending || !otpCode.test(code)) return;
    if (Date.now() >= pending.challenge.expiresAt) {
      reset(); setFailure(new ApiFailure(403, "delegation_assurance_expired")); return;
    }
    const attempt = { idempotencyKey: pending.key, state: pending.challenge.state, code };
    setCode(""); setFailure(undefined); setBusy(true);
    try { await submit(pending.action, attempt); }
    catch (cause) { setFailure(asFailure(cause)); }
    finally { setBusy(false); }
  };
  return { pending, code, setCode, failure, busy, reset, begin, verify };
}

function DelegationVerification<T>({ assurance, id, i18n }: { assurance: ReturnType<typeof useDelegationAssurance<T>>; id: string; i18n: Translator }) {
  return <>
    {assurance.pending ? <div className="pi-delegation-verification">
      <Field label={i18n.text("accessAssuranceCode")} help={i18n.text("delegationVerificationHelp")} htmlFor={id}>
        <Input autoFocus id={id} disabled={assurance.busy} inputMode="numeric" autoComplete="one-time-code" maxLength={6}
          value={assurance.code} onChange={(event) => assurance.setCode(event.target.value.replace(/[^0-9]/g, ""))} />
      </Field>
      <Button type="button" disabled={assurance.busy} onClick={assurance.reset}>{i18n.text("delegationRestartVerification")}</Button>
    </div> : null}
    {assurance.failure ? <div className="pi-inline-error" role="alert">{delegationFailure(assurance.failure, i18n)}</div> : null}
  </>;
}

function DelegationStatus({ item, now, i18n }: { item: ResourceDelegation; now: number; i18n: Translator }) {
  const status = effectiveStatus(item, now);
  return <Badge tone={status === "active" ? "success" : status === "expired" ? "warning" : "danger"}>{i18n.text(status)}</Badge>;
}
function DelegationState({ title, body, action, tone = "empty" }: { title: string; body?: string; action?: React.ReactNode; tone?: "empty" | "error" }) {
  return <div className={`pi-state pi-state--${tone}`}>{tone === "error" ? <AlertTriangle size={24} /> : <Link2 size={24} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>;
}
function Detail({ label, value, code = false }: { label: string; value: string; code?: boolean }) { return <div><span>{label}</span>{code ? <code>{value}</code> : <strong>{value}</strong>}</div>; }
function effectiveStatus(item: ResourceDelegation, now: number): Exclude<VisibleStatus, "all"> { return item.status === "revoked" ? "revoked" : item.expiresAtMillis <= now ? "expired" : "active"; }
function purposeKey(value: ResourceDelegationPurpose): "delegationPurposeAgent" | "delegationPurposeAutomation" | "delegationPurposeIntegration" { return value === "agent_execution" ? "delegationPurposeAgent" : value === "automation_execution" ? "delegationPurposeAutomation" : "delegationPurposeIntegration"; }
function validIdentifier(value: string): boolean { return /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value); }
function validReason(value: string): boolean { return value === value.trim() && value.length >= 3 && value.length <= 512 && !/[\u0000-\u001f\u007f<>]/.test(value); }
function localDateTime(value: number): string { const date = new Date(value - new Date(value).getTimezoneOffset() * 60 * 1000); return date.toISOString().slice(0, 16); }
function asFailure(cause: unknown): ApiFailure { return cause instanceof ApiFailure ? cause : new ApiFailure(0, "request_failed"); }
function delegationFailure(error: ApiFailure | undefined, i18n: Translator): string {
  if (!error) return i18n.text("delegationGenericError");
  if (error.code === "delegation_assurance_required") return i18n.text("accessAssuranceRejected");
  if (error.code === "delegation_assurance_factor_required") return i18n.text("accessAssuranceFactorRequired");
  if (error.code === "delegation_assurance_expired") return i18n.text("accessAssuranceExpired");
  if (error.status === 401) return i18n.text("sessionExpired");
  if (error.status === 403) return i18n.text("delegationForbidden");
  if (error.status === 404) return i18n.text("delegationNotFound");
  if (error.status === 409) return i18n.text("delegationConflict");
  if (error.status === 429) return i18n.text("delegationRateLimited");
  return i18n.text("delegationGenericError");
}
