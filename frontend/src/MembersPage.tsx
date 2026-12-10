import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  KeyRound,
  MailPlus,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ApiFailure } from "./api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  Badge,
  Button,
  Dialog,
  DialogContent,
  Field,
  Input,
  Select,
} from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  MemberClient,
  memberPermissions,
  memberWorkerTypes,
  type Member,
  type MemberDisableImpact,
  type MemberInput,
  type MemberPage,
  type MemberStatus,
  type MemberWorkerType,
} from "./members-api";
import { OrganizationClient, organizationPermissions, type OrganizationUnit } from "./organizations-api";

type LoadState = "loading" | "ready" | "error" | "denied";
type CreationMode = "invite" | "direct";

export function MembersPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => new MemberClient(host), [host]);
  const organizationClient = useMemo(() => new OrganizationClient(host), [host]);
  const mayRead = host.hasCapability(memberPermissions.search);
  const mayLoadOrganizations = host.hasCapability(organizationPermissions.read);
  const mayInvite = host.hasCapability(memberPermissions.invite) && mayLoadOrganizations;
  const mayCreate = host.hasCapability(memberPermissions.create) && mayLoadOrganizations;
  const mayResend = host.hasCapability(memberPermissions.resendInvitation);
  const mayDisable = host.hasCapability(memberPermissions.disable) && host.hasCapability(memberPermissions.disableImpact);
  const mayEnable = host.hasCapability(memberPermissions.enable);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [actionFailure, setActionFailure] = useState<ApiFailure>();
  const [page, setPage] = useState<MemberPage>({ items: [], total: 0, hasNext: false });
  const [organizations, setOrganizations] = useState<OrganizationUnit[]>([]);
  const [organizationFailure, setOrganizationFailure] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | MemberStatus>("all");
  const [cursor, setCursor] = useState<string>();
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>([]);
  const [refreshRevision, setRefreshRevision] = useState(0);
  const [selected, setSelected] = useState<Member>();
  const [creationMode, setCreationMode] = useState<CreationMode>();
  const [provisioning, setProvisioning] = useState<{ member: Member; password: string }>();
  const [statusDialog, setStatusDialog] = useState<{ member: Member; next: MemberStatus; impact?: MemberDisableImpact }>();
  const [resendTarget, setResendTarget] = useState<Member>();
  const [preparingAction, setPreparingAction] = useState(false);
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);

  useEffect(() => {
    const sequence = ++requestSequence.current;
    const controller = new AbortController();
    setFailure(undefined);
    if (!mayRead) {
      setPage({ items: [], total: 0, hasNext: false });
      setLoadState("denied");
      return () => controller.abort();
    }
    setLoadState("loading");
    void client.list({ after: cursor, search, ...(status === "all" ? {} : { status }) }, controller.signal)
      .then((value) => {
        if (requestSequence.current !== sequence || controller.signal.aborted) return;
        setPage(value);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (requestSequence.current !== sequence || controller.signal.aborted) return;
        const apiFailure = error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
        setFailure(apiFailure);
        setLoadState(apiFailure.status === 403 ? "denied" : "error");
      });
    return () => controller.abort();
  }, [client, cursor, mayRead, refreshRevision, search, status]);

  useEffect(() => {
    if (!mayLoadOrganizations) {
      setOrganizations([]);
      return;
    }
    const controller = new AbortController();
    void organizationClient.list(controller.signal)
      .then((value) => {
        setOrganizations(value.filter((item) => item.status === "active").sort((left, right) => left.path.localeCompare(right.path)));
        setOrganizationFailure(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setOrganizationFailure(true);
      });
    return () => controller.abort();
  }, [mayLoadOrganizations, organizationClient]);

  const organizationNames = useMemo(() => new Map(organizations.map((item) => [item.organizationUnitId, item.name])), [organizations]);
  const openDetails = (member: Member) => setSelected(member);
  const columns = useMemo<ColumnDef<Member>[]>(() => [
    {
      accessorKey: "name",
      header: i18n.text("member"),
      cell: ({ row }) => <span className="pi-member-name"><i aria-hidden="true"><UserRound size={15} /></i><span><strong>{row.original.name}</strong><small>{row.original.email}</small></span></span>,
    },
    { id: "organization", header: i18n.text("memberOrganization"), cell: ({ row }) => <span>{row.original.organizationId ? organizationNames.get(row.original.organizationId) ?? row.original.organizationId : i18n.text("notAssigned")}</span> },
    { id: "worker", header: i18n.text("memberWorkerType"), cell: ({ row }) => i18n.text(memberWorkerTypeMessage(row.original.workerType)) },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <MemberStatusBadge status={row.original.status} i18n={i18n} /> },
    { accessorKey: "updatedAtMillis", header: i18n.text("updated"), cell: ({ getValue }) => <span className="pi-date">{i18n.date(Number(getValue()))}</span> },
    {
      id: "actions",
      header: () => <span className="pi-sr-only">{i18n.text("actions")}</span>,
      cell: ({ row }) => <Button variant="ghost" className="pi-row-action" aria-label={`${i18n.text("memberDetails")}: ${row.original.name}`} onClick={(event) => { event.stopPropagation(); openDetails(row.original); }}><MoreHorizontal aria-hidden="true" size={18} /></Button>,
    },
  ], [i18n, organizationNames]);
  const table = useReactTable({ data: page.items, columns, getCoreRowModel: getCoreRowModel() });

  const resetFirstPage = () => {
    setCursor(undefined);
    setCursorHistory([]);
    setRefreshRevision((value) => value + 1);
  };

  const applySearch = (event: FormEvent) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setCursor(undefined);
    setCursorHistory([]);
  };

  const saveMember = async (input: MemberInput) => {
    setActionFailure(undefined);
    if (creationMode === "invite") {
      const result = await client.invite(input);
      setCreationMode(undefined);
      setSelected(result.member);
      setNotice(result.deliveryStatus === "sent" && result.expiresAtMillis
        ? i18n.text("memberInvitationSent", { date: i18n.date(result.expiresAtMillis) })
        : i18n.text("memberInvitationFailed", { code: result.deliveryError ?? "delivery_failed" }));
    } else {
      const result = await client.create(input);
      setCreationMode(undefined);
      setSelected(undefined);
      setProvisioning({ member: result.member, password: result.initialPassword });
    }
    resetFirstPage();
  };

  const prepareStatus = async (member: Member) => {
    const next: MemberStatus = member.status === "active" ? "disabled" : "active";
    setActionFailure(undefined);
    if (next === "active") {
      setStatusDialog({ member, next });
      return;
    }
    setPreparingAction(true);
    try {
      const impact = await client.disableImpact(member.userId);
      setStatusDialog({ member, next, impact });
    } catch (error) {
      setActionFailure(asApiFailure(error));
    } finally {
      setPreparingAction(false);
    }
  };

  const changeStatus = async () => {
    if (!statusDialog) return;
    try {
      await client.setStatus(statusDialog.member.userId, statusDialog.next);
      setNotice(i18n.text(statusDialog.next === "active" ? "memberEnabled" : "memberDisabled"));
      setStatusDialog(undefined);
      setSelected(undefined);
      resetFirstPage();
    } catch (error) {
      setActionFailure(asApiFailure(error));
      setStatusDialog(undefined);
    }
  };

  const resendInvitation = async () => {
    if (!resendTarget) return;
    try {
      const receipt = await client.resendInvitation(resendTarget.userId);
      setNotice(i18n.text("memberInvitationSent", { date: i18n.date(receipt.expiresAtMillis) }));
      setResendTarget(undefined);
    } catch (error) {
      setActionFailure(asApiFailure(error));
      setResendTarget(undefined);
    }
  };

  return (
    <main className="pi-page" lang={i18n.locale}>
      <header className="pi-page-header">
        <div><p className="pi-eyebrow">Praxis Identity</p><h1>{i18n.text("membersTitle")}</h1><p className="pi-page-description">{i18n.text("membersDescription")}</p></div>
        <div className="pi-heading-actions">
          <Button disabled={!mayCreate || organizationFailure || organizations.length === 0} onClick={() => setCreationMode("direct")} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined}><Plus aria-hidden="true" size={17} />{i18n.text("createMemberDirectly")}</Button>
          <Button variant="primary" disabled={!mayInvite || organizationFailure || organizations.length === 0} onClick={() => setCreationMode("invite")} title={!mayInvite ? i18n.text("permissionDeniedAction") : undefined}><MailPlus aria-hidden="true" size={17} />{i18n.text("inviteMember")}</Button>
        </div>
      </header>

      <section className="pi-authority" aria-labelledby="pi-member-authority-title">
        <ShieldCheck aria-hidden="true" size={19} />
        <div><h2 id="pi-member-authority-title">{i18n.text("memberAuthorityTitle")}</h2><p>{i18n.text("memberAuthorityBody")}</p></div>
        <span className="pi-read-only"><UserRound aria-hidden="true" size={14} />{i18n.text("humanAccountsOnly")}</span>
      </section>

      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><button onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</button></div> : null}
      {actionFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberFailureMessage(actionFailure, i18n)}</div> : null}
      {organizationFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{i18n.text("memberOrganizationsUnavailable")}</div> : null}

      <section className="pi-workspace" aria-label={i18n.text("membersTitle")}>
        <div className="pi-toolbar">
          <form className="pi-search" onSubmit={applySearch}>
            <span className="pi-sr-only">{i18n.text("memberSearchLabel")}</span>
            <Search aria-hidden="true" size={16} />
            <input value={searchInput} maxLength={256} onChange={(event) => setSearchInput(event.target.value)} placeholder={i18n.text("memberSearchPlaceholder")} aria-label={i18n.text("memberSearchLabel")} />
          </form>
          <label className="pi-filter">
            <span>{i18n.text("memberStatusFilter")}</span>
            <Select value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setCursor(undefined); setCursorHistory([]); }}>
              <option value="all">{i18n.text("allMemberStatuses")}</option>
              <option value="active">{i18n.text("active")}</option>
              <option value="disabled">{i18n.text("memberDisabledStatus")}</option>
            </Select>
          </label>
          <span className="pi-current-page">{i18n.text("memberCount", { visible: page.items.length, total: page.total })}</span>
          <Button variant="ghost" onClick={() => setRefreshRevision((value) => value + 1)} disabled={loadState === "loading"}><RefreshCw aria-hidden="true" size={16} />{i18n.text("refresh")}</Button>
        </div>

        <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <MemberState kind="loading" title={i18n.text("membersLoading")} /> : null}
          {loadState === "denied" ? <MemberState kind="error" title={i18n.text("membersForbidden")} /> : null}
          {loadState === "error" ? <MemberState kind="error" title={memberFailureMessage(failure, i18n)} action={<Button onClick={() => setRefreshRevision((value) => value + 1)}>{i18n.text("retry")}</Button>} /> : null}
          {loadState === "ready" && page.items.length === 0 ? <MemberState kind="empty" title={search || status !== "all" ? i18n.text("memberNoMatchesTitle") : i18n.text("memberEmptyTitle")} body={search || status !== "all" ? i18n.text("memberNoMatchesBody") : i18n.text("memberEmptyBody")} action={!search && status === "all" && mayInvite ? <Button variant="primary" onClick={() => setCreationMode("invite")}>{i18n.text("inviteMember")}</Button> : undefined} /> : null}
          {loadState === "ready" && page.items.length > 0 ? (
            <>
              <table className="pi-table">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.userId} tabIndex={0} onClick={() => openDetails(row.original)} onKeyDown={(event) => { if (event.key === "Enter") openDetails(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
              <div className="pi-mobile-list">{page.items.map((member) => <button className="pi-mobile-card" key={member.userId} onClick={() => openDetails(member)}><span><strong>{member.name}</strong><MemberStatusBadge status={member.status} i18n={i18n} /></span><small>{member.email}</small><small>{member.organizationId ? organizationNames.get(member.organizationId) ?? member.organizationId : i18n.text("notAssigned")}</small></button>)}</div>
            </>
          ) : null}
        </div>
        {loadState === "ready" && (cursorHistory.length > 0 || page.hasNext) ? <div className="pi-pagination"><span>{i18n.text("pageNumber", { page: cursorHistory.length + 1 })}</span><div><Button disabled={cursorHistory.length === 0} onClick={() => { const history = [...cursorHistory]; setCursor(history.pop()); setCursorHistory(history); }}><ChevronLeft aria-hidden="true" size={16} />{i18n.text("previousPage")}</Button><Button disabled={!page.hasNext || !page.nextCursor} onClick={() => { setCursorHistory((history) => [...history, cursor]); setCursor(page.nextCursor); }}>{i18n.text("nextPage")}<ChevronRight aria-hidden="true" size={16} /></Button></div></div> : null}
      </section>

      <MemberDrawer
        member={selected}
        organizationName={selected?.organizationId ? organizationNames.get(selected.organizationId) : undefined}
        i18n={i18n}
        canResend={mayResend}
        canChangeStatus={selected?.status === "active" ? mayDisable : mayEnable}
        actionBusy={preparingAction}
        onClose={() => setSelected(undefined)}
        onResend={(member) => setResendTarget(member)}
        onStatus={(member) => void prepareStatus(member)}
      />
      <MemberEditor mode={creationMode} organizations={organizations} i18n={i18n} onClose={() => setCreationMode(undefined)} onSave={saveMember} />
      <MemberStatusDialog value={statusDialog} i18n={i18n} onClose={() => setStatusDialog(undefined)} onConfirm={() => void changeStatus()} />
      <ResendDialog member={resendTarget} i18n={i18n} onClose={() => setResendTarget(undefined)} onConfirm={() => void resendInvitation()} />
      <ProvisioningDialog value={provisioning} i18n={i18n} onClose={() => setProvisioning(undefined)} />
    </main>
  );
}

function MemberEditor({ mode, organizations, i18n, onClose, onSave }: { mode?: CreationMode; organizations: OrganizationUnit[]; i18n: Translator; onClose(): void; onSave(value: MemberInput): Promise<void> }) {
  const [value, setValue] = useState<MemberInput>(() => emptyMemberInput(i18n));
  const [errors, setErrors] = useState<Partial<Record<keyof MemberInput, string>>>({});
  const [failure, setFailure] = useState<ApiFailure>();
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!mode) return;
    setValue(emptyMemberInput(i18n));
    setErrors({});
    setFailure(undefined);
    setSubmitting(false);
  }, [i18n, mode]);
  const update = <Key extends keyof MemberInput>(key: Key, next: MemberInput[Key]) => setValue((current) => ({ ...current, [key]: next }));
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateMember(value, i18n);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setSubmitting(true);
    setFailure(undefined);
    try {
      await onSave({ ...value, name: value.name.trim(), email: value.email.trim(), workerNumber: value.workerNumber?.trim() || undefined });
    } catch (error) {
      setFailure(asApiFailure(error));
      setSubmitting(false);
    }
  };
  return (
    <Dialog open={Boolean(mode)} onOpenChange={(open) => { if (!open && !submitting) onClose(); }}>
      {mode ? <DialogContent title={i18n.text(mode === "invite" ? "inviteMemberTitle" : "createMemberTitle")} description={i18n.text(mode === "invite" ? "inviteMemberDescription" : "createMemberDescription")} closeLabel={i18n.text("close")}>
        <form className="pi-form" onSubmit={submit}>
          {mode === "direct" ? <div className="pi-sensitive-note"><KeyRound aria-hidden="true" size={18} /><span><strong>{i18n.text("directCreateWarningTitle")}</strong><small>{i18n.text("directCreateWarningBody")}</small></span></div> : null}
          <div className="pi-form-grid">
            <Field label={i18n.text("memberName")} help={i18n.text("memberNameHelp")} error={errors.name} htmlFor="pi-member-name"><Input id="pi-member-name" autoFocus value={value.name} maxLength={256} onChange={(event) => update("name", event.target.value)} /></Field>
            <Field label={i18n.text("memberEmail")} help={i18n.text("memberEmailHelp")} error={errors.email} htmlFor="pi-member-email"><Input id="pi-member-email" type="email" value={value.email} maxLength={320} onChange={(event) => update("email", event.target.value)} /></Field>
            <Field label={i18n.text("memberOrganization")} help={i18n.text("memberOrganizationHelp")} error={errors.organizationId} htmlFor="pi-member-org"><Select id="pi-member-org" value={value.organizationId} onChange={(event) => update("organizationId", event.target.value)}><option value="">{i18n.text("selectOrganization")}</option>{organizations.map((organization) => <option key={organization.organizationUnitId} value={organization.organizationUnitId}>{"—".repeat(Math.min(organization.depth, 6))} {organization.name} · {organization.code}</option>)}</Select></Field>
            <Field label={i18n.text("memberWorkerType")} help={i18n.text("memberWorkerTypeHelp")} htmlFor="pi-member-worker-type"><Select id="pi-member-worker-type" value={value.workerType} onChange={(event) => update("workerType", event.target.value as MemberWorkerType)}>{memberWorkerTypes.map((workerType) => <option key={workerType} value={workerType}>{i18n.text(memberWorkerTypeMessage(workerType))}</option>)}</Select></Field>
            <Field label={i18n.text("memberWorkerNumber")} help={i18n.text("memberWorkerNumberHelp")} error={errors.workerNumber} htmlFor="pi-member-worker-number"><Input id="pi-member-worker-number" value={value.workerNumber ?? ""} maxLength={128} onChange={(event) => update("workerNumber", event.target.value || undefined)} /></Field>
            <Field label={i18n.text("memberLocale")} help={i18n.text("memberLocaleHelp")} htmlFor="pi-member-locale"><Select id="pi-member-locale" value={value.locale} onChange={(event) => update("locale", event.target.value as MemberInput["locale"])}><option value="en-US">English</option><option value="zh-CN">简体中文</option><option value="ja-JP">日本語</option></Select></Field>
          </div>
          {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberFailureMessage(failure, i18n)}</div> : null}
          <div className="pi-dialog-actions"><Button type="button" onClick={onClose} disabled={submitting}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting}>{submitting ? i18n.text("savingMember") : i18n.text(mode === "invite" ? "sendInvitation" : "createMemberDirectly")}</Button></div>
        </form>
      </DialogContent> : null}
    </Dialog>
  );
}

function MemberDrawer({ member, organizationName, i18n, canResend, canChangeStatus, actionBusy, onClose, onResend, onStatus }: { member?: Member; organizationName?: string; i18n: Translator; canResend: boolean; canChangeStatus: boolean; actionBusy: boolean; onClose(): void; onResend(member: Member): void; onStatus(member: Member): void }) {
  return <Dialog open={Boolean(member)} onOpenChange={(open) => { if (!open) onClose(); }}>{member ? <DialogContent kind="drawer" title={member.name} description={member.email} closeLabel={i18n.text("close")}>
    <div className="pi-drawer-body">
      <MemberStatusBadge status={member.status} i18n={i18n} />
      <Definition label={i18n.text("memberIdentifier")} value={member.userId} code />
      <Definition label={i18n.text("memberOrganization")} value={organizationName ?? member.organizationId ?? i18n.text("notAssigned")} />
      {member.organizationId ? <Definition label={i18n.text("organizationIdentifier")} value={member.organizationId} code /> : null}
      <Definition label={i18n.text("memberWorkerType")} value={i18n.text(memberWorkerTypeMessage(member.workerType))} />
      <Definition label={i18n.text("memberWorkerNumber")} value={member.workerNumber ?? i18n.text("notAssigned")} code={Boolean(member.workerNumber)} />
      <Definition label={i18n.text("memberLocale")} value={member.locale ?? i18n.text("notAssigned")} />
      <Definition label={i18n.text("created")} value={i18n.date(member.createdAtMillis)} />
      <Definition label={i18n.text("updated")} value={i18n.date(member.updatedAtMillis)} />
    </div>
    {canResend || canChangeStatus ? <div className="pi-drawer-actions">{canResend ? <Button onClick={() => onResend(member)}><MailPlus aria-hidden="true" size={16} />{i18n.text("resendInvitation")}</Button> : null}{canChangeStatus ? <Button variant={member.status === "active" ? "danger" : "primary"} disabled={actionBusy} onClick={() => onStatus(member)}>{member.status === "active" ? i18n.text("disableMember") : i18n.text("enableMember")}</Button> : null}</div> : null}
  </DialogContent> : null}</Dialog>;
}

function MemberStatusDialog({ value, i18n, onClose, onConfirm }: { value?: { member: Member; next: MemberStatus; impact?: MemberDisableImpact }; i18n: Translator; onClose(): void; onConfirm(): void }) {
  const disabling = value?.next === "disabled";
  return <AlertDialog open={Boolean(value)} onOpenChange={(open) => { if (!open) onClose(); }}>{value ? <AlertDialogContent title={i18n.text(disabling ? "disableMemberTitle" : "enableMemberTitle")} description={i18n.text(disabling ? "disableMemberDescription" : "enableMemberDescription")}>
    <div className="pi-impact-key"><UserRound aria-hidden="true" size={17} /><strong>{value.member.name}</strong><code>{value.member.email}</code>{value.impact ? <small>{i18n.text("disableMemberImpact", { sessions: value.impact.sessionsWillBeRevoked ? 1 : 0, roles: value.impact.activeRoleCount, profiles: value.impact.profileBindingCount })}</small> : null}</div>
    <div className="pi-dialog-actions"><AlertDialogCancel asChild><Button>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant={disabling ? "danger" : "primary"} onClick={onConfirm}>{i18n.text(disabling ? "disableMember" : "enableMember")}</Button></AlertDialogAction></div>
  </AlertDialogContent> : null}</AlertDialog>;
}

function ResendDialog({ member, i18n, onClose, onConfirm }: { member?: Member; i18n: Translator; onClose(): void; onConfirm(): void }) {
  return <AlertDialog open={Boolean(member)} onOpenChange={(open) => { if (!open) onClose(); }}>{member ? <AlertDialogContent title={i18n.text("resendInvitationTitle")} description={i18n.text("resendInvitationDescription")}><div className="pi-impact-key"><MailPlus aria-hidden="true" size={17} /><strong>{member.name}</strong><code>{member.email}</code><small>{i18n.text("resendInvitationImpact")}</small></div><div className="pi-dialog-actions"><AlertDialogCancel asChild><Button>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="primary" onClick={onConfirm}>{i18n.text("resendInvitation")}</Button></AlertDialogAction></div></AlertDialogContent> : null}</AlertDialog>;
}

function ProvisioningDialog({ value, i18n, onClose }: { value?: { member: Member; password: string }; i18n: Translator; onClose(): void }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => setCopied(false), [value]);
  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value.password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return <Dialog open={Boolean(value)} onOpenChange={(open) => { if (!open) onClose(); }}>{value ? <DialogContent title={i18n.text("initialPasswordTitle")} description={i18n.text("initialPasswordDescription")} closeLabel={i18n.text("close")}><div className="pi-secret-once"><span><KeyRound aria-hidden="true" size={18} />{i18n.text("shownOnce")}</span><code>{value.password}</code><Button type="button" onClick={() => void copy()}><Copy aria-hidden="true" size={16} />{i18n.text(copied ? "copied" : "copyPassword")}</Button><small>{i18n.text("initialPasswordMember", { name: value.member.name, email: value.member.email })}</small></div><div className="pi-dialog-actions"><Button variant="primary" onClick={onClose}>{i18n.text("passwordSavedClose")}</Button></div></DialogContent> : null}</Dialog>;
}

function Definition({ label, value, code = false }: { label: string; value: string; code?: boolean }) {
  return <div className="pi-definition"><span className="pi-definition-label">{label}</span>{code ? <code className="pi-code">{value}</code> : <span>{value}</span>}</div>;
}

function MemberStatusBadge({ status, i18n }: { status: MemberStatus; i18n: Translator }) {
  return <Badge tone={status === "active" ? "success" : "neutral"}>{i18n.text(status === "active" ? "active" : "memberDisabledStatus")}</Badge>;
}

function MemberState({ kind, title, body, action }: { kind: "loading" | "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) {
  return <div className={`pi-state pi-state--${kind}`} role={kind === "error" ? "alert" : "status"}>{kind === "loading" ? <span className="pi-spinner" /> : kind === "error" ? <AlertTriangle aria-hidden="true" size={24} /> : <UserRound aria-hidden="true" size={26} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>;
}

function emptyMemberInput(i18n: Translator): MemberInput {
  return { name: "", email: "", organizationId: "", workerType: "employee", locale: i18n.locale };
}

function validateMember(value: MemberInput, i18n: Translator): Partial<Record<keyof MemberInput, string>> {
  const errors: Partial<Record<keyof MemberInput, string>> = {};
  if (!plainText(value.name, 1, 256)) errors.name = i18n.text("invalidMemberName");
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value.email.trim()) || value.email.length > 320) errors.email = i18n.text("invalidMemberEmail");
  if (!value.organizationId) errors.organizationId = i18n.text("memberOrganizationRequired");
  if (value.workerNumber && !plainText(value.workerNumber, 1, 128)) errors.workerNumber = i18n.text("invalidWorkerNumber");
  return errors;
}

function plainText(value: string, minimum: number, maximum: number): boolean {
  const trimmed = value.trim();
  return trimmed.length >= minimum && trimmed.length <= maximum && !/[\u0000\r\n<>]/.test(trimmed);
}

function memberWorkerTypeMessage(value?: MemberWorkerType): "workerEmployee" | "workerContractor" | "workerPartner" | "workerTemporary" | "notAssigned" {
  switch (value) {
  case "employee": return "workerEmployee";
  case "contractor": return "workerContractor";
  case "partner_staff": return "workerPartner";
  case "temporary": return "workerTemporary";
  default: return "notAssigned";
  }
}

function memberFailureMessage(failure: ApiFailure | undefined, i18n: Translator): string {
  if (!failure) return i18n.text("genericMemberError");
  if (failure.status === 401) return i18n.text("memberSessionExpired");
  if (failure.status === 403) return i18n.text("membersForbidden");
  if (failure.status === 404) return i18n.text("memberNotFound");
  if (failure.status === 409 || failure.status === 412) return i18n.text("memberConflict");
  return i18n.text("genericMemberError");
}

function asApiFailure(error: unknown): ApiFailure {
  return error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
}
