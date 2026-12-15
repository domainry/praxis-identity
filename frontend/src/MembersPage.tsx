import { useRoleLabels } from "./useRoleLabels";
import { organizationChoices } from "./organizations";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, Building2, CheckCircle2, Copy, KeyRound, MailPlus, Plus, RefreshCw, Search, X, ShieldCheck, Trash2, UserRound } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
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
  SelectOption,
  Textarea,
  type PageSizeOption,
  type RowAction,
} from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  memberClient,
  memberPermissions,
  memberWorkerTypes,
  type Member,
  type MemberDisableImpact,
  type MemberInput,
  type MemberPage,
  type MemberRoleAssignment,
  type MemberScopeContextPreview,
  type MemberScopeContextInput,
  type MemberSecurityFactor,
  type MemberSecurityFactorType,
  type MemberSecurityProfile,
  type MemberStatus,
  type MemberWorkerType,
  type AssignableMemberRole,
  organizationClient,
  organizationPermissions,
  type OrganizationUnit,
} from "./project-client";

type LoadState = "loading" | "ready" | "error" | "denied";
type CreationMode = "invite" | "direct";

export function MembersPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => memberClient(host), [host]);
  const organizationsClient = useMemo(() => organizationClient(host), [host]);
  const mayRead = host.hasCapability(memberPermissions.search);
  const mayLoadOrganizations = host.hasCapability(organizationPermissions.read);
  const mayInvite = host.hasCapability(memberPermissions.invite) && mayLoadOrganizations;
  const mayCreate = host.hasCapability(memberPermissions.create) && mayLoadOrganizations;
  const mayResend = host.hasCapability(memberPermissions.resendInvitation);
  const mayDisable = host.hasCapability(memberPermissions.disable) && host.hasCapability(memberPermissions.disableImpact);
  const mayEnable = host.hasCapability(memberPermissions.enable);
  const mayListRoles = host.hasCapability(memberPermissions.roleList);
  const mayAssignRoles = host.hasCapability(memberPermissions.roleAssignable) && host.hasCapability(memberPermissions.roleAssign);
  const mayRevokeRoles = host.hasCapability(memberPermissions.roleRevoke);
  const mayViewSecurity = host.hasCapability(memberPermissions.securityGet);
  const mayRevokeFactor = host.hasCapability(memberPermissions.mfaRevoke);
  const mayManageScopeContext = mayRead && mayLoadOrganizations && host.hasCapability(memberPermissions.get) &&
    host.hasCapability(memberPermissions.scopeContextImpact) && host.hasCapability(memberPermissions.scopeContextUpdate);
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
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [refreshRevision, setRefreshRevision] = useState(0);
  const [selected, setSelected] = useState<Member>();
  const [roleTarget, setRoleTarget] = useState<Member>();
  const [scopeTarget, setScopeTarget] = useState<Member>();
  const [securityTarget, setSecurityTarget] = useState<Member>();
  const [creationMode, setCreationMode] = useState<CreationMode>();
  const [batchImportOpen, setBatchImportOpen] = useState(false);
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
    void client.list({ after: cursor, limit: pageSize, search, ...(status === "all" ? {} : { status }) }, controller.signal)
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
  }, [client, cursor, mayRead, pageSize, refreshRevision, search, status]);

  useEffect(() => {
    if (!mayLoadOrganizations) {
      setOrganizations([]);
      return;
    }
    const controller = new AbortController();
    void organizationsClient.listActiveOptions(controller.signal)
      .then((value) => {
        setOrganizations(value);
        setOrganizationFailure(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setOrganizationFailure(true);
      });
    return () => controller.abort();
  }, [mayLoadOrganizations, organizationsClient]);

  const organizationNames = useMemo(() => new Map(organizations.map((item) => [item.organizationUnitId, item.name])), [organizations]);
  const memberNames = useMemo(() => new Map(page.items.map((item) => [item.userId, item.name])), [page.items]);
  const openDetails = (member: Member) => setSelected((current) => (current?.userId === member.userId ? undefined : member));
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
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const member = row.original;
        const canChangeStatus = member.status === "active" ? mayDisable : mayEnable;
        const actions: RowAction[] = [];
        if (mayListRoles) {
          actions.push({
            key: "roles",
            label: i18n.text("rowActionRoles"),
            ariaLabel: `${i18n.text("manageMemberRoles")}: ${member.name}`,
            onSelect: () => setRoleTarget(member),
          });
        }
        if (canChangeStatus) {
          const statusLabel = i18n.text(member.status === "active" ? "rowActionDisable" : "rowActionEnable");
          actions.push({
            key: "status",
            label: statusLabel,
            ariaLabel: `${statusLabel}: ${member.name}`,
            danger: member.status === "active",
            disabled: preparingAction,
            onSelect: () => void prepareStatus(member),
          });
        }
        if (mayManageScopeContext) {
          actions.push({
            key: "scope",
            label: i18n.text("rowActionScope"),
            ariaLabel: `${i18n.text("manageMemberScopeContext")}: ${member.name}`,
            onSelect: () => setScopeTarget(member),
          });
        }
        if (mayViewSecurity) {
          actions.push({
            key: "security",
            label: i18n.text("rowActionSecurity"),
            ariaLabel: `${i18n.text("manageMemberSecurity")}: ${member.name}`,
            onSelect: () => setSecurityTarget(member),
          });
        }
        if (mayResend) {
          actions.push({
            key: "resend",
            label: i18n.text("rowActionResend"),
            ariaLabel: `${i18n.text("resendInvitation")}: ${member.name}`,
            onSelect: () => setResendTarget(member),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, mayDisable, mayEnable, mayListRoles, mayManageScopeContext, mayResend, mayViewSecurity, organizationNames, preparingAction]);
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

  const exportMembersCSV = () => {
    const headers = ["Name", "Email", "Organization", "Worker Type", "Status", "Updated"];
    const rows = page.items.map((m) => [
      m.name,
      m.email,
      (m.organizationId ? organizationNames.get(m.organizationId) : "") || "",
      m.workerType ?? "",
      m.status,
      m.updatedAtMillis ? new Date(m.updatedAtMillis).toISOString() : "",
    ]);
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "praxis-members.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="pi-page" lang={i18n.locale} data-product-list-page>
      <header className="pi-page-header">
        <PageIntro title={i18n.text("membersTitle")} description={i18n.text("membersDescription")}
          help={i18n.text("memberAuthorityTitle")} scope={i18n.text("humanAccountsOnly")}>
          <p>{i18n.text("memberAuthorityBody")}</p>
        </PageIntro>
        <div className="pi-heading-actions">
          <Button type="button" disabled={page.items.length === 0} onClick={exportMembersCSV}>导出 CSV</Button>
          <Button disabled={(!mayInvite && !mayCreate) || organizationFailure || organizations.length === 0} onClick={() => setBatchImportOpen(true)}>批量导入</Button>
          <Button disabled={!mayCreate || organizationFailure || organizations.length === 0} onClick={() => setCreationMode("direct")} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined} data-product-list-editor-trigger="create"><Plus aria-hidden="true" size={17} />{i18n.text("createMemberDirectly")}</Button>
          <Button variant="primary" disabled={!mayInvite || organizationFailure || organizations.length === 0} onClick={() => setCreationMode("invite")} title={!mayInvite ? i18n.text("permissionDeniedAction") : undefined} data-product-list-editor-trigger="create"><MailPlus aria-hidden="true" size={17} />{i18n.text("inviteMember")}</Button>
        </div>
      </header>


      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
      {actionFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberFailureMessage(actionFailure, i18n)}</div> : null}
      {organizationFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{i18n.text("memberOrganizationsUnavailable")}</div> : null}

      <section className="pi-workspace" aria-label={i18n.text("membersTitle")} data-product-list-primary>
        <div className="pi-toolbar" data-product-list-query>
          <form className="pi-search" role="search" onSubmit={applySearch}>
            <Input unstyled value={searchInput} maxLength={256} onChange={(event) => setSearchInput(event.target.value)}
              placeholder={i18n.text("memberSearchPlaceholder")} aria-label={i18n.text("memberSearchLabel")} />
            {searchInput || search ? <Button unstyled type="button" aria-label={i18n.text("clearSearch")} onClick={() => {
              setSearchInput("");
              setSearch("");
              setCursor(undefined);
              setCursorHistory([]);
            }}><X size={15} aria-hidden="true" /></Button> : null}
            <Button unstyled type="submit" aria-label={i18n.text("submitSearch")}><Search size={16} aria-hidden="true" /></Button>
          </form>
          <label className="pi-filter">
            <span>{i18n.text("memberStatusFilter")}</span>
            <Select value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setCursor(undefined); setCursorHistory([]); }}>
              <SelectOption value="all">{i18n.text("allMemberStatuses")}</SelectOption>
              <SelectOption value="active">{i18n.text("active")}</SelectOption>
              <SelectOption value="disabled">{i18n.text("memberDisabledStatus")}</SelectOption>
            </Select>
          </label>
          <span className="pi-current-page">{i18n.text("memberCount", { visible: page.items.length, total: page.total })}</span>
          <Button variant="ghost" onClick={() => setRefreshRevision((value) => value + 1)} disabled={loadState === "loading"}><RefreshCw aria-hidden="true" size={16} />{i18n.text("refresh")}</Button>
        </div>

        <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <MemberState kind="loading" title={i18n.text("membersLoading")} /> : null}
          {loadState === "denied" ? <MemberState kind="error" title={i18n.text("membersForbidden")} /> : null}
          {loadState === "error" ? <MemberState kind="error" title={memberFailureMessage(failure, i18n)} action={<Button onClick={() => setRefreshRevision((value) => value + 1)}>{i18n.text("retry")}</Button>} /> : null}
          {loadState === "ready" && page.items.length === 0 ? <MemberState kind="empty" title={search || status !== "all" ? i18n.text("memberNoMatchesTitle") : i18n.text("memberEmptyTitle")} body={search || status !== "all" ? i18n.text("memberNoMatchesBody") : i18n.text("memberEmptyBody")} action={!search && status === "all" && mayInvite ? <Button variant="primary" onClick={() => setCreationMode("invite")} data-product-list-editor-trigger="create">{i18n.text("inviteMember")}</Button> : undefined} /> : null}
          {loadState === "ready" && page.items.length > 0 ? (
            <>
              <table className="pi-table">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.userId} tabIndex={0} onClick={() => openDetails(row.original)} onKeyDown={(event) => { if (event.key === "Enter") openDetails(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
              <div className="pi-mobile-list">{page.items.map((member) => <Button unstyled className="pi-mobile-card" key={member.userId} onClick={() => openDetails(member)}><span><strong>{member.name}</strong><MemberStatusBadge status={member.status} i18n={i18n} /></span><small>{member.email}</small><small>{member.organizationId ? organizationNames.get(member.organizationId) ?? member.organizationId : i18n.text("notAssigned")}</small></Button>)}</div>
            </>
          ) : null}
        </div>
        {loadState === "ready" ? (
          <PaginationBar
            page={cursorHistory.length + 1}
            pageSize={pageSize}
            itemCount={page.items.length}
            total={page.total}
            hasPrevious={cursorHistory.length > 0}
            hasNext={Boolean(page.hasNext && page.nextCursor)}
            i18n={i18n}
            onPrevious={() => {
              const history = [...cursorHistory];
              setCursor(history.pop());
              setCursorHistory(history);
            }}
            onNext={() => {
              setCursorHistory((history) => [...history, cursor]);
              setCursor(page.nextCursor);
            }}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCursor(undefined);
              setCursorHistory([]);
            }}
          />
        ) : null}
      </section>

      <MemberDrawer
        member={selected}
        organizationName={selected?.organizationId ? organizationNames.get(selected.organizationId) : undefined}
        supportOrganizationName={selected?.supportOrganizationId ? organizationNames.get(selected.supportOrganizationId) : undefined}
        managerName={selected?.managerUserId ? memberNames.get(selected.managerUserId) : undefined}
        i18n={i18n}
        canResend={mayResend}
        canChangeStatus={selected?.status === "active" ? mayDisable : mayEnable}
        canManageRoles={mayListRoles}
        canManageScopeContext={mayManageScopeContext}
        canManageSecurity={mayViewSecurity}
        actionBusy={preparingAction}
        onClose={() => setSelected(undefined)}
        onResend={(member) => setResendTarget(member)}
        onStatus={(member) => void prepareStatus(member)}
        onRoles={(member) => { setSelected(undefined); setRoleTarget(member); }}
        onScopeContext={(member) => { setSelected(undefined); setScopeTarget(member); }}
        onSecurity={(member) => { setSelected(undefined); setSecurityTarget(member); }}
      />
      <MemberRolesDialog host={host} member={roleTarget} client={client} i18n={i18n} canAssign={mayAssignRoles} canRevoke={mayRevokeRoles} onClose={() => setRoleTarget(undefined)} />
      <MemberScopeContextDialog member={scopeTarget} client={client} organizations={organizations} i18n={i18n} onClose={() => setScopeTarget(undefined)} onSaved={() => { setScopeTarget(undefined); setNotice(i18n.text("memberScopeContextSaved")); resetFirstPage(); }} />
      <MemberSecurityDialog member={securityTarget} client={client} i18n={i18n} canRevoke={mayRevokeFactor} onClose={() => setSecurityTarget(undefined)} onRevoked={() => setNotice(i18n.text("memberSecurityRevokeSuccess"))} />
      <MemberEditor mode={creationMode} organizations={organizations} i18n={i18n} onClose={() => setCreationMode(undefined)} onSave={saveMember} />
      <BatchImportMembersDialog
        open={batchImportOpen}
        organizations={organizations}
        client={client}
        i18n={i18n}
        canInvite={mayInvite}
        canCreate={mayCreate}
        onClose={() => setBatchImportOpen(false)}
        onDone={(count) => {
          setBatchImportOpen(false);
          setNotice(`批量导入完成，成功导入 ${count} 名成员`);
          resetFirstPage();
        }}
      />
      <MemberStatusDialog value={statusDialog} i18n={i18n} onClose={() => setStatusDialog(undefined)} onConfirm={() => void changeStatus()} />
      <ResendDialog member={resendTarget} i18n={i18n} onClose={() => setResendTarget(undefined)} onConfirm={() => void resendInvitation()} />
      <ProvisioningDialog value={provisioning} i18n={i18n} onClose={() => setProvisioning(undefined)} />
    </main>
  );
}

function BatchImportMembersDialog({ open, organizations, client, i18n, canInvite, canCreate, onClose, onDone }: {
  open: boolean;
  organizations: OrganizationUnit[];
  client: ReturnType<typeof memberClient>;
  i18n: Translator;
  canInvite: boolean;
  canCreate: boolean;
  onClose(): void;
  onDone(count: number): void;
}) {
  const [csvText, setCsvText] = useState("");
  const [orgId, setOrgId] = useState("");
  const [mode, setMode] = useState<CreationMode>(canInvite ? "invite" : "direct");
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ ok: number; failed: string[] }>();

  useEffect(() => {
    if (open) {
      setCsvText("");
      setOrgId(organizations[0]?.organizationUnitId ?? "");
      setMode(canInvite ? "invite" : "direct");
      setResult(undefined);
    }
  }, [open, organizations, canInvite]);

  const parsedRows = useMemo(() => {
    return csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.toLowerCase().startsWith("name,") && !line.startsWith("姓名,"))
      .map((line) => {
        const [displayName = "", email = "", employeeNumber = ""] = line.split(/[,\t]/).map((s) => s.trim());
        return { displayName, email, employeeNumber };
      })
      .filter((r) => r.displayName || r.email);
  }, [csvText]);

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result ?? ""));
    reader.readAsText(file);
  };

  const runImport = async (event: FormEvent) => {
    event.preventDefault();
    if (!orgId || parsedRows.length === 0) return;
    setImporting(true);
    setResult(undefined);
    let ok = 0;
    const failed: string[] = [];
    for (const row of parsedRows) {
      if (!row.displayName || !row.email.includes("@")) {
        failed.push(`${row.displayName || row.email || "空行"}: 姓名或邮箱格式无效`);
        continue;
      }
      try {
        const payload: MemberInput = {
          name: row.displayName,
          email: row.email,
          organizationId: orgId,
          ...(row.employeeNumber ? { employeeNumber: row.employeeNumber } : {}),
          workerType: "employee",
          locale: i18n.locale,
        };
        if (mode === "invite") await client.invite(payload);
        else await client.create(payload);
        ok += 1;
      } catch (err) {
        failed.push(`${row.email}: ${err instanceof ApiFailure ? memberFailureMessage(err, i18n) : "导入失败"}`);
      }
    }
    setImporting(false);
    setResult({ ok, failed });
    if (ok > 0 && failed.length === 0) onDone(ok);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !importing) onClose(); }}>
      <DialogContent title="批量导入成员 (CSV)" description="每行一条：姓名,邮箱,工号（可选）。支持直接上传 CSV 文件或粘贴文本。" closeLabel={i18n.text("close")}>
        <form className="pi-form" onSubmit={(event) => void runImport(event)}>
          <div className="pi-form-grid">
            <Field label="默认归属组织" htmlFor="pi-batch-org">
              <praxis-choice config={{ inputId: "pi-batch-org", label: "默认归属组织", value: orgId, options: organizationChoices(organizations), onPick: setOrgId }} />
            </Field>
            <Field label="导入方式" htmlFor="pi-batch-mode">
              <Select id="pi-batch-mode" value={mode} onChange={(event) => setMode(event.target.value as CreationMode)}>
                {canInvite ? <SelectOption value="invite">发送邀请</SelectOption> : null}
                {canCreate ? <SelectOption value="direct">直接创建账号</SelectOption> : null}
              </Select>
            </Field>
          </div>
          <Field label="上传 CSV 文件（可选）" htmlFor="pi-batch-file">
            <Input id="pi-batch-file" type="file" accept=".csv,.txt" onChange={handleFile} />
          </Field>
          <Field label={`成员列表（已解析 ${parsedRows.length} 条）`} htmlFor="pi-batch-csv">
            <Textarea id="pi-batch-csv" rows={6} placeholder={"张三,zhangsan@company.com,EMP001\n李四,lisi@company.com,EMP002"} value={csvText} onChange={(event) => setCsvText(event.target.value)} />
          </Field>
          {result ? (
            <div className={result.failed.length ? "pi-inline-error" : "pi-notice pi-notice--success"} role="status">
              <span>成功 {result.ok} 条{result.failed.length ? `，失败 ${result.failed.length} 条：${result.failed.slice(0, 3).join("；")}` : ""}</span>
            </div>
          ) : null}
          <div className="pi-dialog-actions">
            <Button type="button" onClick={onClose} disabled={importing}>{i18n.text("cancel")}</Button>
            <Button type="submit" variant="primary" disabled={importing || !orgId || parsedRows.length === 0}>
              {importing ? "导入中..." : `开始导入 (${parsedRows.length})`}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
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
      {mode ? <DialogContent title={i18n.text(mode === "invite" ? "inviteMemberTitle" : "createMemberTitle")} description={i18n.text(mode === "invite" ? "inviteMemberDescription" : "createMemberDescription")} closeLabel={i18n.text("close")} editor="create">
        <form className="pi-form pi-dialog-editor-form" onSubmit={submit}>
          <div className="pi-dialog-scroll" data-product-list-editor-scroll>
            {mode === "direct" ? <div className="pi-sensitive-note"><KeyRound aria-hidden="true" size={18} /><span><strong>{i18n.text("directCreateWarningTitle")}</strong><small>{i18n.text("directCreateWarningBody")}</small></span></div> : null}
            <div className="pi-form-grid">
            <Field label={i18n.text("memberName")} help={i18n.text("memberNameHelp")} error={errors.name} htmlFor="pi-member-name"><Input id="pi-member-name" autoFocus value={value.name} maxLength={256} onChange={(event) => update("name", event.target.value)} /></Field>
            <Field label={i18n.text("memberEmail")} help={i18n.text("memberEmailHelp")} error={errors.email} htmlFor="pi-member-email"><Input id="pi-member-email" type="email" value={value.email} maxLength={320} onChange={(event) => update("email", event.target.value)} /></Field>
            <Field label={i18n.text("memberOrganization")} help={i18n.text("memberOrganizationHelp")} error={errors.organizationId} htmlFor="pi-member-org"><praxis-choice config={{ inputId: "pi-member-org", label: i18n.text("memberOrganization"), value: value.organizationId, placeholder: i18n.text("selectOrganization"), options: organizationChoices(organizations), onPick: id => update("organizationId", id) }} /></Field>
            <Field label={i18n.text("memberWorkerType")} help={i18n.text("memberWorkerTypeHelp")} htmlFor="pi-member-worker-type"><Select id="pi-member-worker-type" value={value.workerType} onChange={(event) => update("workerType", event.target.value as MemberWorkerType)}>{memberWorkerTypes.map((workerType) => <SelectOption key={workerType} value={workerType}>{i18n.text(memberWorkerTypeMessage(workerType))}</SelectOption>)}</Select></Field>
            <Field label={i18n.text("memberWorkerNumber")} help={i18n.text("memberWorkerNumberHelp")} error={errors.workerNumber} htmlFor="pi-member-worker-number"><Input id="pi-member-worker-number" value={value.workerNumber ?? ""} maxLength={128} onChange={(event) => update("workerNumber", event.target.value || undefined)} /></Field>
            <Field label={i18n.text("memberLocale")} help={i18n.text("memberLocaleHelp")} htmlFor="pi-member-locale"><Select id="pi-member-locale" value={value.locale} onChange={(event) => update("locale", event.target.value as MemberInput["locale"])}><SelectOption value="en-US">English</SelectOption><SelectOption value="zh-CN">简体中文</SelectOption><SelectOption value="ja-JP">日本語</SelectOption></Select></Field>
            </div>
            {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberFailureMessage(failure, i18n)}</div> : null}
          </div>
          <div className="pi-dialog-actions" data-product-list-editor-actions><Button type="button" onClick={onClose} disabled={submitting} data-product-list-editor-cancel>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting} data-product-list-editor-submit>{submitting ? i18n.text("savingMember") : i18n.text(mode === "invite" ? "sendInvitation" : "createMemberDirectly")}</Button></div>
        </form>
      </DialogContent> : null}
    </Dialog>
  );
}

function MemberDrawer({ member, organizationName, supportOrganizationName, managerName, i18n, canResend, canChangeStatus, canManageRoles, canManageScopeContext, canManageSecurity, actionBusy, onClose, onResend, onStatus, onRoles, onScopeContext, onSecurity }: { member?: Member; organizationName?: string; supportOrganizationName?: string; managerName?: string; i18n: Translator; canResend: boolean; canChangeStatus: boolean; canManageRoles: boolean; canManageScopeContext: boolean; canManageSecurity: boolean; actionBusy: boolean; onClose(): void; onResend(member: Member): void; onStatus(member: Member): void; onRoles(member: Member): void; onScopeContext(member: Member): void; onSecurity(member: Member): void }) {
  return <Dialog open={Boolean(member)} onOpenChange={(open) => { if (!open) onClose(); }}>{member ? <DialogContent kind="drawer" title={member.name} description={member.email} closeLabel={i18n.text("close")}>
    <div className="pi-drawer-body">
      <MemberStatusBadge status={member.status} i18n={i18n} />
      <Definition label={i18n.text("memberIdentifier")} value={member.userId} code />
      <Definition label={i18n.text("memberOrganization")} value={organizationName ?? member.organizationId ?? i18n.text("notAssigned")} />
      {member.organizationId ? <Definition label={i18n.text("organizationIdentifier")} value={member.organizationId} code /> : null}
      <Definition label={i18n.text("memberSupportOrganization")} value={supportOrganizationName ?? member.supportOrganizationId ?? i18n.text("notAssigned")} />
      <Definition label={i18n.text("memberManager")} value={managerName ?? member.managerUserId ?? i18n.text("notAssigned")} />
      <Definition label={i18n.text("memberWorkerType")} value={i18n.text(memberWorkerTypeMessage(member.workerType))} />
      <Definition label={i18n.text("memberWorkerNumber")} value={member.workerNumber ?? i18n.text("notAssigned")} code={Boolean(member.workerNumber)} />
      <Definition label={i18n.text("memberLocale")} value={member.locale ?? i18n.text("notAssigned")} />
      <Definition label={i18n.text("created")} value={i18n.date(member.createdAtMillis)} />
      <Definition label={i18n.text("updated")} value={i18n.date(member.updatedAtMillis)} />
    </div>
    {canResend || canChangeStatus || canManageRoles || canManageScopeContext || canManageSecurity ? <div className="pi-drawer-actions">{canManageSecurity ? <Button onClick={() => onSecurity(member)}><KeyRound aria-hidden="true" size={16} />{i18n.text("manageMemberSecurity")}</Button> : null}{canManageScopeContext ? <Button onClick={() => onScopeContext(member)}><Building2 aria-hidden="true" size={16} />{i18n.text("manageMemberScopeContext")}</Button> : null}{canManageRoles ? <Button onClick={() => onRoles(member)}><ShieldCheck aria-hidden="true" size={16} />{i18n.text("manageMemberRoles")}</Button> : null}{canResend ? <Button onClick={() => onResend(member)}><MailPlus aria-hidden="true" size={16} />{i18n.text("resendInvitation")}</Button> : null}{canChangeStatus ? <Button variant={member.status === "active" ? "danger" : "primary"} disabled={actionBusy} onClick={() => onStatus(member)}>{member.status === "active" ? i18n.text("disableMember") : i18n.text("enableMember")}</Button> : null}</div> : null}
  </DialogContent> : null}</Dialog>;
}

function MemberSecurityDialog({ member, client, i18n, canRevoke, onClose, onRevoked }: { member?: Member; client: ReturnType<typeof memberClient>; i18n: Translator; canRevoke: boolean; onClose(): void; onRevoked(): void }) {
  const [profile, setProfile] = useState<MemberSecurityProfile>();
  const [state, setState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [revision, setRevision] = useState(0);
  const [target, setTarget] = useState<MemberSecurityFactor>();
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState<{ key: string; state: string; expiresAt: number }>();
  const [code, setCode] = useState("");
  const [verificationFailure, setVerificationFailure] = useState<ApiFailure>();
  const verificationInput = useRef<HTMLInputElement>(null);
  const resetVerification = () => { setChallenge(undefined); setCode(""); setVerificationFailure(undefined); };
  const closeRevocation = () => { resetVerification(); setTarget(undefined); };
  useEffect(() => { if (challenge && !busy) verificationInput.current?.focus(); }, [challenge, busy]);

  useEffect(() => {
    if (!member) {
      setProfile(undefined);
      setTarget(undefined);
      setFailure(undefined);
      resetVerification();
      return;
    }
    const controller = new AbortController();
    setState("loading");
    setFailure(undefined);
    void client.securityProfile(member.userId, controller.signal)
      .then((value) => {
        if (controller.signal.aborted) return;
        setProfile(value);
        setState("ready");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const next = asApiFailure(error);
        setFailure(next);
        setState(next.status === 403 ? "denied" : "error");
      });
    return () => controller.abort();
  }, [client, member, revision]);

  const revoke = async (event: FormEvent) => {
    event.preventDefault();
    if (!member || !target || target.status !== "active" || !canRevoke) return;
    if (challenge && challenge.expiresAt <= Date.now()) {
      resetVerification();
      setVerificationFailure(new ApiFailure(403, "member_factor_assurance_expired"));
      return;
    }
    if (challenge && !/^[0-9]{6}$/.test(code)) return;
    setBusy(true);
    setVerificationFailure(undefined);
    try {
      if (!challenge) {
        const key = crypto.randomUUID();
        setChallenge({ key, ...await client.beginFactorRevocation(member.userId, target.factorId, key) });
        return;
      }
      setCode("");
      await client.revokeFactor(member.userId, target.factorId, { key: challenge.key, state: challenge.state, code });
      closeRevocation();
      setRevision((value) => value + 1);
      onRevoked();
    } catch (error) {
      setVerificationFailure(asApiFailure(error));
    } finally {
      setBusy(false);
    }
  };

  return <Dialog open={Boolean(member)} onOpenChange={(open) => { if (!open && !busy) onClose(); }}>{member ? <DialogContent kind="wide" title={i18n.text("memberSecurityTitle")} description={i18n.text("memberSecurityDescription", { name: member.name })} closeLabel={i18n.text("close")}>
    {state === "loading" ? <MemberState kind="loading" title={i18n.text("memberSecurityLoading")} /> : null}
    {state === "denied" ? <MemberState kind="error" title={i18n.text("memberSecurityForbidden")} body={i18n.text("memberSecurityForbiddenBody")} /> : null}
    {state === "error" ? <MemberState kind="error" title={memberSecurityFailureMessage(failure, i18n)} action={<Button onClick={() => setRevision((value) => value + 1)}>{i18n.text("retry")}</Button>} /> : null}
    {state === "ready" && profile ? <>
      <div className="pi-access-facts">
        <Fact label={i18n.text("memberSecurityMFA")} value={i18n.text(profile.mfaEnabled ? "memberSecurityMFAEnabled" : "memberSecurityMFADisabled")} />
        <Fact label={i18n.text("memberSecurityActiveSessions")} value={String(profile.activeSessions)} />
        <Fact label={i18n.text("memberSecurityExternalAccounts")} value={String(profile.externalAccountCount)} />
        <Fact label={i18n.text("memberSecurityAccountState")} value={i18n.text(profile.locked ? "memberSecurityLocked" : "memberSecurityUnlocked")} />
      </div>
      <section className="pi-detail-section">
        <div className="pi-section-heading"><span className="praxis-title"><h3>{i18n.text("memberSecurityCredential")}</h3><praxis-tip label={i18n.text("memberSecurityCredential")} text={i18n.text("memberSecurityCredentialHelp")} /></span></div>
        {profile.credential ? <div className="pi-detail-grid"><Fact label={i18n.text("memberSecurityPasswordUpdated")} value={profile.credential.passwordUpdatedAtMillis ? i18n.date(profile.credential.passwordUpdatedAtMillis) : i18n.text("never")} /><Fact label={i18n.text("memberSecurityLastLogin")} value={profile.credential.lastLoginAtMillis ? i18n.date(profile.credential.lastLoginAtMillis) : i18n.text("never")} /><Fact label={i18n.text("memberSecurityPasswordChange")} value={i18n.text(profile.credential.mustChangePassword ? "memberSecurityRequired" : "memberSecurityNotRequired")} /></div> : <p>{i18n.text("memberSecurityCredentialUnavailable")}</p>}
      </section>
      <section className="pi-detail-section">
        <div className="pi-section-heading"><span className="praxis-title"><h3>{i18n.text("memberSecurityFactors")}</h3><praxis-tip label={i18n.text("memberSecurityFactors")} text={i18n.text("memberSecurityFactorsHelp")} /></span></div>
        {profile.factors.length === 0 ? <MemberState kind="empty" title={i18n.text("memberSecurityNoFactors")} body={i18n.text("memberSecurityNoFactorsBody")} /> : (
          <ul className="pi-member-factors" role="list">
            {profile.factors.map((factor) => {
              const type = i18n.text(memberSecurityFactorTypeKey(factor.type));
              const active = factor.status === "active";
              return <li className="pi-member-factor" key={factor.factorId}>
                <div className="pi-member-factor-name">
                  <strong>{factor.label || type}</strong>
                  <small>{factor.label ? type : null}{factor.label && factor.provider ? " · " : null}{factor.provider}</small>
                </div>
                <Badge tone={active ? "success" : "neutral"}>{i18n.text(active ? "active" : "revoked")}</Badge>
                <Fact label={i18n.text("memberSecurityVerified")} value={factor.verifiedAtMillis ? i18n.date(factor.verifiedAtMillis) : i18n.text("never")} />
                {active ? <Button variant="danger" disabled={!canRevoke || busy} title={!canRevoke ? i18n.text("permissionDeniedAction") : undefined} onClick={() => setTarget(factor)}><Trash2 aria-hidden="true" size={15} />{i18n.text("memberSecurityRevokeFactor")}</Button> : null}
              </li>;
            })}
          </ul>
        )}
      </section>
      <div className="pi-device-boundary"><ShieldCheck aria-hidden="true" size={18} /><p>{i18n.text("memberSecurityBoundary")}</p></div>
      {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberSecurityFailureMessage(failure, i18n)}</div> : null}
      <div className="pi-dialog-actions"><Button onClick={onClose} disabled={busy}>{i18n.text("close")}</Button></div>
    </> : null}
    <AlertDialog open={Boolean(target)} onOpenChange={(open) => { if (!open && !busy) closeRevocation(); }}>
      {target ? <AlertDialogContent title={i18n.text("memberSecurityRevokeTitle")} description={i18n.text("memberSecurityRevokeDescription", { factor: target.label || i18n.text(memberSecurityFactorTypeKey(target.type)), name: member.name })}>
        <form className="pi-form" onSubmit={(event) => void revoke(event)}>
          <div className="pi-impact-key"><KeyRound aria-hidden="true" size={17} /><strong>{target.label || i18n.text(memberSecurityFactorTypeKey(target.type))}</strong><code>{target.factorId}</code><small>{i18n.text("memberSecurityRevokeImpact")}</small></div>
          {challenge ? <div className="pi-delegation-verification">
            <Field label={i18n.text("accessAssuranceCode")} help={i18n.text("memberFactorVerificationHelp")} htmlFor="member-factor-revocation-code">
              <Input ref={verificationInput} id="member-factor-revocation-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={busy} value={code} onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, ""))} />
            </Field>
            <Button type="button" disabled={busy} onClick={resetVerification}>{i18n.text("accessAssuranceRestart")}</Button>
          </div> : null}
          {verificationFailure ? <div className="pi-inline-error" role="alert">{memberSecurityFailureMessage(verificationFailure, i18n)}</div> : null}
          <div className="pi-dialog-actions"><AlertDialogCancel asChild><Button type="button" disabled={busy}>{i18n.text("cancel")}</Button></AlertDialogCancel>
            <Button variant="danger" type="submit" disabled={busy || Boolean(challenge && !/^[0-9]{6}$/.test(code))}>
              {i18n.text(busy ? "memberSecurityRevoking" : challenge ? "memberSecurityConfirmRevoke" : "delegationContinueVerification")}
            </Button></div>
        </form>
      </AlertDialogContent> : null}
    </AlertDialog>
  </DialogContent> : null}</Dialog>;
}

function MemberScopeContextDialog({ member, client, organizations, i18n, onClose, onSaved }: { member?: Member; client: ReturnType<typeof memberClient>; organizations: OrganizationUnit[]; i18n: Translator; onClose(): void; onSaved(member: Member): void }) {
  const [snapshot, setSnapshot] = useState<Member>();
  const [schemaHash, setSchemaHash] = useState("");
  const [managers, setManagers] = useState<Member[]>([]);
  const [value, setValue] = useState<MemberScopeContextInput>({ organizationId: "" });
  const [reason, setReason] = useState("");
  const [verifiedPreview, setVerifiedPreview] = useState<MemberScopeContextPreview>();
  const [impactSnapshot, setImpactSnapshot] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();

  useEffect(() => {
    if (!member) {
      setSnapshot(undefined);
      setSchemaHash("");
      setManagers([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setFailure(undefined);
    setVerifiedPreview(undefined);
    setImpactSnapshot(undefined);
    setReason("");
    void Promise.all([client.scopeContextSnapshot(member.userId, controller.signal), client.listActiveOptions(controller.signal)])
      .then(([current, options]) => {
        if (controller.signal.aborted) return;
        setSnapshot(current.member);
        setSchemaHash(current.schemaHash);
        setValue(memberScopeContext(current.member));
        setManagers(options.filter((option) => option.userId !== member.userId));
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setFailure(asApiFailure(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [client, member]);

  const organizationNames = useMemo(() => new Map(organizations.map((item) => [item.organizationUnitId, item.name])), [organizations]);
  const managerNames = useMemo(() => new Map(managers.map((item) => [item.userId, item.name])), [managers]);
  const draftSnapshot = memberScopeContextSnapshot(value);
  const currentSnapshot = snapshot ? memberScopeContextSnapshot(memberScopeContext(snapshot)) : "";
  const changed = currentSnapshot !== "" && draftSnapshot !== currentSnapshot;
  const impact = verifiedPreview?.impact;
  const impactCurrent = verifiedPreview !== undefined && verifiedPreview.preview.expires_at_ms > Date.now() && impactSnapshot === draftSnapshot;
  const valid = organizations.some((item) => item.organizationUnitId === value.organizationId) &&
    (!value.supportOrganizationId || organizations.some((item) => item.organizationUnitId === value.supportOrganizationId)) &&
    (!value.managerUserId || managers.some((item) => item.userId === value.managerUserId));

  const update = <Key extends keyof MemberScopeContextInput>(key: Key, next: MemberScopeContextInput[Key]) => {
    setValue((current) => ({ ...current, [key]: next || undefined }));
    setVerifiedPreview(undefined);
    setImpactSnapshot(undefined);
  };
  const preview = async () => {
    if (!member || !changed || !valid || !schemaHash || busy) return;
    const requestedSnapshot = draftSnapshot;
    setBusy(true);
    setFailure(undefined);
    try {
      const next = await client.previewScopeContext(member.userId, value, schemaHash);
      setVerifiedPreview(next);
      setImpactSnapshot(requestedSnapshot);
    } catch (error) {
      setVerifiedPreview(undefined);
      setImpactSnapshot(undefined);
      setFailure(asApiFailure(error));
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    if (!member || !verifiedPreview || !impactCurrent || !impact?.scopeRevisionWillChange || !valid || !plainText(reason, 3, 512) || busy) return;
    setBusy(true);
    setFailure(undefined);
    try {
      const result = await client.updateScopeContext(member.userId, { ...value, businessReason: reason.trim(), preview: verifiedPreview.preview });
      onSaved(result.member);
    } catch (error) {
      const failure = asApiFailure(error);
      if (failure.status === 409 || failure.status === 412) setVerifiedPreview(undefined);
      setFailure(failure);
    } finally {
      setBusy(false);
    }
  };

  return <Dialog open={Boolean(member)} onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
    {member ? <DialogContent kind="wide" title={i18n.text("memberScopeContextTitle", { name: member.name })} description={i18n.text("memberScopeContextDescription")} closeLabel={i18n.text("close")}>
      <div className="pi-form">
        {loading ? <MemberState kind="loading" title={i18n.text("memberScopeContextLoading")} /> : <>
          <div className="pi-sensitive-note"><ShieldCheck aria-hidden="true" size={18} /><span><strong>{i18n.text("memberScopeAuthorityTitle")}</strong><small>{i18n.text("memberScopeAuthorityBody")}</small></span></div>
          <div className="pi-form-grid">
            <Field label={i18n.text("memberOrganization")} help={i18n.text("memberScopeOrganizationHelp")} htmlFor="member-scope-org"><praxis-choice config={{ inputId: "member-scope-org", label: i18n.text("memberOrganization"), value: value.organizationId, placeholder: i18n.text("selectOrganization"), options: organizationChoices(organizations), onPick: id => update("organizationId", id) }} /></Field>
            <Field label={i18n.text("memberSupportOrganization")} help={i18n.text("memberSupportOrganizationHelp")} htmlFor="member-scope-support">{organizations.length > 5 || organizations.some(unit => unit.parentId) ? <praxis-choice config={{ inputId: "member-scope-support", label: i18n.text("memberSupportOrganization"), value: value.supportOrganizationId ?? "", placeholder: i18n.text("selectOrganization"), options: organizationChoices(organizations), onPick: id => update("supportOrganizationId", id) }} /> : <Select id="member-scope-support" value={value.supportOrganizationId ?? ""} onChange={(event) => update("supportOrganizationId", event.target.value)}><SelectOption value="">{i18n.text("notAssigned")}</SelectOption>{organizations.map((organization) => <SelectOption key={organization.organizationUnitId} value={organization.organizationUnitId}>{organization.name} · {organization.code}</SelectOption>)}</Select>}</Field>
            <Field label={i18n.text("memberManager")} help={i18n.text("memberManagerHelp")} htmlFor="member-scope-manager"><praxis-choice config={{ inputId: "member-scope-manager", label: i18n.text("memberManager"), value: value.managerUserId ?? "", placeholder: i18n.text("notAssigned"), options: managers.map(manager => ({ value: manager.userId, label: manager.name, detail: manager.email })), onPick: id => update("managerUserId", id) }} /></Field>
          </div>
          <section className="pi-role-impact-preview">
            <header><div className="praxis-title"><strong>{i18n.text("memberScopeImpactTitle")}</strong><praxis-tip label={i18n.text("memberScopeImpactTitle")} text={i18n.text("memberScopeImpactHelp")} /></div><Button disabled={busy || !changed || !valid} onClick={() => void preview()}><ShieldCheck size={16} />{i18n.text(impactCurrent ? "refreshImpact" : "previewImpact")}</Button></header>
            {impactCurrent && impact ? <><div className="pi-impact-grid"><Fact label={i18n.text("memberScopeRevisionChange")} value={i18n.text(impact.scopeRevisionWillChange ? "yes" : "no")} /><Fact label={i18n.text("memberScopeSessionImpact")} value={i18n.text(impact.sessionsRequireReauthorization ? "yes" : "no")} /><Fact label={i18n.text("memberScopeReportingImpact")} value={String(impact.affectedReportingUserCount)} /></div><div className="pi-form-grid"><Definition label={i18n.text("memberScopeCurrentOrganization")} value={organizationNames.get(impact.current.organizationId) ?? impact.current.organizationId} /><Definition label={i18n.text("memberScopeProposedOrganization")} value={organizationNames.get(impact.proposed.organizationId) ?? impact.proposed.organizationId} /><Definition label={i18n.text("memberScopeProposedManager")} value={impact.proposed.managerUserId ? managerNames.get(impact.proposed.managerUserId) ?? impact.proposed.managerUserId : i18n.text("notAssigned")} /></div></> : <p className="pi-muted">{changed ? i18n.text("memberScopePreviewRequired") : i18n.text("memberScopeNoChanges")}</p>}
          </section>
          <Field label={i18n.text("businessReason")} help={i18n.text("memberScopeReasonHelp")} htmlFor="member-scope-reason"><Textarea id="member-scope-reason" maxLength={512} value={reason} onChange={(event) => setReason(event.target.value)} /></Field>
        </>}
        {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{memberFailureMessage(failure, i18n)}</div> : null}
        <div className="pi-dialog-actions"><Button onClick={onClose} disabled={busy}>{i18n.text("cancel")}</Button><Button variant="primary" disabled={loading || busy || !impactCurrent || !impact?.scopeRevisionWillChange || !valid || !plainText(reason, 3, 512)} onClick={() => void save()}>{busy ? i18n.text("savingMemberScopeContext") : i18n.text("saveMemberScopeContext")}</Button></div>
      </div>
    </DialogContent> : null}
  </Dialog>;
}

function MemberRolesDialog({ host, member, client, i18n, canAssign, canRevoke, onClose }: { host: PraxisIdentityHost; member?: Member; client: ReturnType<typeof memberClient>; i18n: Translator; canAssign: boolean; canRevoke: boolean; onClose(): void }) {
  const [assignments, setAssignments] = useState<MemberRoleAssignment[]>([]);
  const [roles, setRoles] = useState<AssignableMemberRole[]>([]);
  const [schemaHash, setSchemaHash] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const [revision, setRevision] = useState(0);
  const [roleId, setRoleId] = useState("");
  const [reason, setReason] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [revokeTarget, setRevokeTarget] = useState<MemberRoleAssignment>();
  const [revokeReason, setRevokeReason] = useState("");
  const [revokeError, setRevokeError] = useState("");
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    if (!member) {
      setAssignments([]);
      setRoles([]);
      setSchemaHash(undefined);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setFailure(undefined);
    const roleCatalog = canAssign ? client.assignableRoles(member.userId, controller.signal) : Promise.resolve([]);
    void Promise.all([client.roleAssignments(member.userId, controller.signal), roleCatalog])
      .then(([assignmentResult, roleItems]) => {
        if (controller.signal.aborted) return;
        setAssignments(assignmentResult.items);
        setSchemaHash(assignmentResult.schemaHash);
        setRoles(roleItems);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setFailure(asApiFailure(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [canAssign, client, member, revision]);

  useEffect(() => {
    if (!member) return;
    setRoleId("");
    setReason("");
    setValidUntil("");
    setFormError("");
    setNotice("");
    setRevokeTarget(undefined);
    setRevokeReason("");
    setRevokeError("");
  }, [member]);

  const activeAssignments = useMemo(() => assignments.filter(currentMemberRoleAssignment), [assignments]);
  const activeRoleIds = useMemo(() => new Set(activeAssignments.map((assignment) => assignment.roleId)), [activeAssignments]);
  const availableRoles = useMemo(() => roles.filter((role) => !activeRoleIds.has(role.roleId)), [activeRoleIds, roles]);
  const roleLabels = useRoleLabels(host, activeAssignments, roles);

  useEffect(() => {
    if (roleId && !availableRoles.some(role => role.roleId === roleId)) setRoleId("");
  }, [availableRoles, roleId]);

  const assign = async (event: FormEvent) => {
    event.preventDefault();
    if (!member || !schemaHash || !roleId || !plainText(reason, 3, 512)) {
      setFormError(i18n.text("invalidMemberRoleForm"));
      return;
    }
    let expiration: string | undefined;
    if (validUntil) {
      const parsed = Date.parse(validUntil);
      if (!Number.isFinite(parsed) || parsed <= Date.now() + 5 * 60 * 1000 || parsed >= Date.now() + 366 * 24 * 60 * 60 * 1000) {
        setFormError(i18n.text("invalidMemberRoleExpiry"));
        return;
      }
      expiration = new Date(parsed).toISOString();
    }
    setSaving(true);
    setFormError("");
    try {
      await client.assignRole(member.userId, { roleId, reason: reason.trim(), schemaHash, ...(expiration ? { validUntil: expiration } : {}) });
      setReason("");
      setValidUntil("");
      setNotice(i18n.text("memberRoleAssigned"));
      setRevision((value) => value + 1);
    } catch (error) {
      setFormError(memberFailureMessage(asApiFailure(error), i18n));
    } finally {
      setSaving(false);
    }
  };

  const revoke = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!member || !revokeTarget || !plainText(revokeReason, 3, 512)) {
      setRevokeError(i18n.text("invalidMemberRoleForm"));
      return;
    }
    setRevoking(true);
    setRevokeError("");
    try {
      await client.revokeRole(member.userId, revokeTarget.roleId, revokeReason);
      setRevokeTarget(undefined);
      setRevokeReason("");
      setNotice(i18n.text("memberRoleRevoked"));
      setRevision((value) => value + 1);
    } catch (error) {
      setRevokeError(memberFailureMessage(asApiFailure(error), i18n));
    } finally {
      setRevoking(false);
    }
  };

  return <>
    <Dialog open={Boolean(member)} onOpenChange={(open) => { if (!open && !saving && !revoking) onClose(); }}>
      {member ? <DialogContent kind="wide" title={i18n.text("memberRolesTitle", { name: member.name })} description={i18n.text("memberRolesDescription")} closeLabel={i18n.text("close")}>
        <div className="pi-member-role-layout">
          {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span></div> : null}
          {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} /><span>{memberFailureMessage(failure, i18n)}</span><Button onClick={() => setRevision((value) => value + 1)}>{i18n.text("retry")}</Button></div> : null}
          <section className="pi-detail-section" aria-busy={loading}>
            <div className="pi-section-heading"><span className="praxis-title"><h3>{i18n.text("currentMemberRoles")}</h3><praxis-tip label={i18n.text("currentMemberRoles")} text={i18n.text("currentMemberRolesHelp")} /></span><Badge tone={member.status === "active" ? "success" : "neutral"}>{i18n.text(member.status === "active" ? "active" : "memberDisabledStatus")}</Badge></div>
            {loading ? <MemberState kind="loading" title={i18n.text("memberRolesLoading")} /> : activeAssignments.length === 0 ? <p className="pi-muted">{i18n.text("noMemberRoles")}</p> : <div className="pi-role-chip-list">{activeAssignments.map((assignment) => <span className="pi-role-chip" key={`${assignment.roleId}:${assignment.source ?? ""}:${assignment.validUntil ?? assignment.expiresAt ?? ""}`}><span><strong title={assignment.roleId}>{roleLabels.get(assignment.roleId) ?? assignment.roleId}</strong><small>{assignment.validUntil || assignment.expiresAt ? i18n.text("memberRoleExpires", { date: i18n.date(Date.parse(assignment.validUntil ?? assignment.expiresAt ?? "")) }) : i18n.text("memberRoleNoExpiry")}</small></span>{canRevoke ? <Button unstyled aria-label={`${i18n.text("revokeRole")}: ${roleLabels.get(assignment.roleId) ?? assignment.roleId}`} onClick={() => { setRevokeTarget(assignment); setRevokeReason(""); setRevokeError(""); }}><Trash2 aria-hidden="true" size={14} /></Button> : null}</span>)}</div>}
          </section>
          {canAssign ? <section className="pi-detail-section"><div className="pi-section-heading"><span className="praxis-title"><h3>{i18n.text("assignMemberRole")}</h3><praxis-tip label={i18n.text("assignMemberRole")} text={i18n.text("assignMemberRoleHelp")} /></span></div>{member.status !== "active" ? <p className="pi-muted">{i18n.text("memberRoleDisabledHelp")}</p> : <form className="pi-form pi-member-role-form" onSubmit={(event) => void assign(event)}><Field label={i18n.text("role")} htmlFor="member-role">{availableRoles.length > 5 ? <praxis-choice config={{ inputId: "member-role", label: i18n.text("role"), value: roleId, options: availableRoles.map(role => ({ value: role.roleId, label: role.label, detail: role.key })), onPick: setRoleId }} /> : <Select id="member-role" value={roleId} disabled={loading || availableRoles.length === 0} onChange={(event) => setRoleId(event.target.value)}><SelectOption value="">{i18n.text("pickRole")}</SelectOption>{availableRoles.map((role) => <SelectOption key={role.roleId} value={role.roleId}>{role.label} ({role.key})</SelectOption>)}</Select>}</Field><Field label={i18n.text("roleValidUntil")} help={i18n.text("roleValidUntilHelp")} htmlFor="member-role-until"><Input id="member-role-until" type="datetime-local" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} /></Field><Field label={i18n.text("businessReason")} help={i18n.text("memberRoleReasonHelp")} htmlFor="member-role-reason"><Textarea id="member-role-reason" value={reason} maxLength={512} onChange={(event) => setReason(event.target.value)} /></Field>{availableRoles.length === 0 && !loading ? <p className="pi-muted">{i18n.text("noAssignableMemberRoles")}</p> : null}{formError ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={16} />{formError}</div> : null}<div className="pi-dialog-actions"><Button type="submit" variant="primary" disabled={saving || loading || !roleId || !schemaHash}>{saving ? i18n.text("savingRole") : i18n.text("assignMemberRole")}</Button></div></form>}</section> : null}
          <div className="pi-dialog-actions"><Button onClick={onClose} disabled={saving || revoking}>{i18n.text("close")}</Button></div>
        </div>
      </DialogContent> : null}
    </Dialog>
    <AlertDialog open={Boolean(revokeTarget)} onOpenChange={(open) => { if (!open && !revoking) setRevokeTarget(undefined); }}>
      {revokeTarget ? <AlertDialogContent title={i18n.text("revokeRoleTitle")} description={i18n.text("revokeRoleDescription", { role: roleLabels.get(revokeTarget.roleId) ?? revokeTarget.roleId })}><Field label={i18n.text("businessReason")} help={i18n.text("memberRoleRevocationReasonHelp")} htmlFor="member-role-revoke-reason"><Textarea id="member-role-revoke-reason" value={revokeReason} maxLength={512} onChange={(event) => setRevokeReason(event.target.value)} /></Field>{revokeError ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={16} />{revokeError}</div> : null}<div className="pi-dialog-actions"><AlertDialogCancel asChild><Button disabled={revoking} onClick={() => setRevokeTarget(undefined)}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" disabled={revoking} onClick={(event) => void revoke(event)}>{revoking ? i18n.text("savingRole") : i18n.text("revokeRole")}</Button></AlertDialogAction></div></AlertDialogContent> : null}
    </AlertDialog>
  </>;
}

function currentMemberRoleAssignment(assignment: MemberRoleAssignment): boolean {
  if (assignment.status === "revoked" || assignment.status === "disabled" || assignment.status === "expired") return false;
  const expiry = assignment.validUntil ?? assignment.expiresAt;
  return expiry === undefined || Date.parse(expiry) > Date.now();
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

function Fact({ label, value }: { label: string; value: string }) {
  return <div><span>{label}</span><strong>{value}</strong></div>;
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

function memberScopeContext(member: Member): MemberScopeContextInput {
  return {
    organizationId: member.organizationId ?? "",
    ...(member.supportOrganizationId ? { supportOrganizationId: member.supportOrganizationId } : {}),
    ...(member.managerUserId ? { managerUserId: member.managerUserId } : {}),
  };
}

function memberScopeContextSnapshot(value: MemberScopeContextInput): string {
  return JSON.stringify({
    organizationId: value.organizationId,
    supportOrganizationId: value.supportOrganizationId ?? "",
    managerUserId: value.managerUserId ?? "",
  });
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

function memberSecurityFactorTypeKey(value: MemberSecurityFactorType): "memberSecurityFactorOTP" | "memberSecurityFactorTOTP" | "memberSecurityFactorPasskey" | "memberSecurityFactorRecovery" | "memberSecurityFactorExternal" {
  switch (value) {
  case "otp": return "memberSecurityFactorOTP";
  case "totp": return "memberSecurityFactorTOTP";
  case "webauthn": return "memberSecurityFactorPasskey";
  case "recovery": return "memberSecurityFactorRecovery";
  case "external": return "memberSecurityFactorExternal";
  }
}

function memberSecurityFailureMessage(failure: ApiFailure | undefined, i18n: Translator): string {
  if (!failure) return i18n.text("memberSecurityGenericError");
  if (failure.code === "member_factor_assurance_required") return i18n.text("accessAssuranceRejected");
  if (failure.code === "member_factor_assurance_factor_required") return i18n.text("accessAssuranceFactorRequired");
  if (failure.code === "member_factor_assurance_expired") return i18n.text("accessAssuranceExpired");
  if (failure.status === 401) return i18n.text("memberSessionExpired");
  if (failure.status === 403) return i18n.text("memberSecurityForbidden");
  if (failure.status === 404) return i18n.text("memberSecurityNotFound");
  if (failure.status === 409 || failure.status === 412) return i18n.text("memberSecurityConflict");
  if (failure.status === 429) return i18n.text("memberSecurityRateLimited");
  return i18n.text("memberSecurityGenericError");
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
