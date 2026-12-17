import { workloadKeyPermissions } from "./project-client";
import { useRoleLabels } from "./useRoleLabels";
import { organizationChoices } from "./organizations";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, Bot, CheckCircle2, Plus, RefreshCw, Search, X, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, Badge, Button, DEFAULT_PAGE_SIZE, Dialog, DialogContent, Field, Input, PaginationBar, RowActions, Select, SelectOption, type PageSizeOption, type RowAction } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  organizationClient,
  organizationPermissions,
  serviceAccountClient,
  serviceAccountPermissions,
  type AssignableServiceRole,
  type ServiceAccount,
  type ServiceAccountPage,
  type ServiceAccountStatus,
  type ServiceAccountType,
  type ServiceDisableImpact,
  type ServiceEffectiveAccess,
  type ServiceRoleAssignment,
  type OrganizationUnit,
} from "./project-client";

type LoadState = "loading" | "ready" | "error" | "denied";
type DetailState = { assignments: ServiceRoleAssignment[]; roles: AssignableServiceRole[]; schemaHash?: string; effective?: ServiceEffectiveAccess; error?: ApiFailure };

const emptyDetails: DetailState = { assignments: [], roles: [] };

export function ServiceAccountsPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => serviceAccountClient(host), [host]);
  const organizationsClient = useMemo(() => organizationClient(host), [host]);
  const mayRead = host.hasCapability(serviceAccountPermissions.search);
  const mayCreate = host.hasCapability(serviceAccountPermissions.create) && host.hasCapability(organizationPermissions.read);
  const mayRoles = host.hasCapability(serviceAccountPermissions.roleList);
  const mayAssignRole = host.hasCapability(serviceAccountPermissions.roleAssign) && host.hasCapability(serviceAccountPermissions.roleAssignable);
  const mayRevokeRole = host.hasCapability(serviceAccountPermissions.roleRevoke);
  const mayEffective = host.hasCapability(serviceAccountPermissions.effectiveAccess);
  const mayDisable = host.hasCapability(serviceAccountPermissions.disable) && host.hasCapability(serviceAccountPermissions.disableImpact);
  const mayEnable = host.hasCapability(serviceAccountPermissions.enable);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [actionFailure, setActionFailure] = useState<ApiFailure>();
  const [page, setPage] = useState<ServiceAccountPage>({ items: [], total: 0, hasNext: false });
  const [accountType, setAccountType] = useState<ServiceAccountType>("service");
  const [status, setStatus] = useState<"all" | ServiceAccountStatus>("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string>();
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [revision, setRevision] = useState(0);
  const [organizations, setOrganizations] = useState<OrganizationUnit[]>([]);
  const [selected, setSelected] = useState<ServiceAccount>();
  const [details, setDetails] = useState<DetailState>(emptyDetails);
  const roleLabels = useRoleLabels(host, details.assignments, details.roles);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [pendingRoleOpen, setPendingRoleOpen] = useState(false);
  const [statusAction, setStatusAction] = useState<{ account: ServiceAccount; next: ServiceAccountStatus; impact?: ServiceDisableImpact }>();
  const [revokeRoleTarget, setRevokeRoleTarget] = useState<ServiceRoleAssignment>();
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);

  useEffect(() => {
    const sequence = ++requestSequence.current;
    const controller = new AbortController();
    setFailure(undefined);
    if (!mayRead) { setLoadState("denied"); setPage({ items: [], total: 0, hasNext: false }); return () => controller.abort(); }
    setLoadState("loading");
    void client.list({ type: accountType, after: cursor, limit: pageSize, search, ...(status === "all" ? {} : { status }) }, controller.signal)
      .then((value) => { if (sequence === requestSequence.current && !controller.signal.aborted) { setPage(value); setLoadState("ready"); } })
      .catch((error: unknown) => { if (sequence !== requestSequence.current || controller.signal.aborted) return; const api = asFailure(error); setFailure(api); setLoadState(api.status === 403 ? "denied" : "error"); });
    return () => controller.abort();
  }, [accountType, client, cursor, mayRead, pageSize, revision, search, status]);

  useEffect(() => {
    if (!mayCreate) { setOrganizations([]); return; }
    const controller = new AbortController();
    void organizationsClient.listActiveOptions(controller.signal).then(setOrganizations).catch(() => { if (!controller.signal.aborted) setOrganizations([]); });
    return () => controller.abort();
  }, [mayCreate, organizationsClient]);

  useEffect(() => {
    if (!selected) { setDetails(emptyDetails); return; }
    let cancelled = false;
    setDetailsLoading(true);
    const assignments = mayRoles ? client.roleAssignments(selected.userId) : Promise.resolve({ items: [], schemaHash: undefined });
    const roles = mayAssignRole ? client.assignableRoles(selected.userId) : Promise.resolve([]);
    const effective = mayEffective ? client.effectiveAccess(selected.userId) : Promise.resolve(undefined);
    void Promise.all([assignments, roles, effective]).then(([assignmentResult, roleItems, effectiveResult]) => {
      if (!cancelled) {
        setDetails({ assignments: assignmentResult.items, roles: roleItems, ...(assignmentResult.schemaHash ? { schemaHash: assignmentResult.schemaHash } : {}), ...(effectiveResult ? { effective: effectiveResult } : {}) });
        if (pendingRoleOpen && assignmentResult.schemaHash && selected.status === "active") {
          setRoleOpen(true);
          setPendingRoleOpen(false);
        }
      }
    }).catch((error: unknown) => { if (!cancelled) { setDetails({ ...emptyDetails, error: asFailure(error) }); setPendingRoleOpen(false); } }).finally(() => { if (!cancelled) setDetailsLoading(false); });
    return () => { cancelled = true; };
  }, [client, mayAssignRole, mayEffective, mayRoles, pendingRoleOpen, revision, selected]);

  const organizationNames = useMemo(() => new Map(organizations.map((item) => [item.organizationUnitId, item.name])), [organizations]);
  const columns = useMemo<ColumnDef<ServiceAccount>[]>(() => [
    { accessorKey: "name", header: i18n.text("serviceAccount"), cell: ({ row }) => <span className="pi-member-name"><i><Bot size={15} /></i><span><strong>{row.original.name}</strong><small>{row.original.email}</small></span></span> },
    { accessorKey: "accountType", header: i18n.text("serviceAccountType"), cell: ({ row }) => i18n.text(row.original.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") },
    { id: "organization", header: i18n.text("memberOrganization"), cell: ({ row }) => row.original.organizationId ? organizationNames.get(row.original.organizationId) ?? row.original.organizationId : i18n.text("notAssigned") },
    { accessorKey: "status", header: i18n.text("status"), cell: ({ row }) => <AccountStatus status={row.original.status} i18n={i18n} /> },
    { accessorKey: "updatedAtMillis", header: i18n.text("updated"), cell: ({ getValue }) => <span className="pi-date">{i18n.date(Number(getValue()))}</span> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const account = row.original;
        const canChangeStatus = account.status === "active" ? mayDisable : mayEnable;
        const actions: RowAction[] = [];
        if (mayAssignRole && account.status === "active") {
          actions.push({
            key: "assignRole",
            label: i18n.text("rowActionRoles"),
            onSelect: () => { setPendingRoleOpen(true); setSelected(account); },
          });
        }
        if (canChangeStatus) {
          actions.push({
            key: "status",
            label: i18n.text(account.status === "active" ? "rowActionDisable" : "rowActionEnable"),
            danger: account.status === "active",
            onSelect: () => void prepareStatus(account),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, mayAssignRole, mayDisable, mayEnable, organizationNames]);
  const table = useReactTable({ data: page.items, columns, getCoreRowModel: getCoreRowModel() });

  const refresh = () => setRevision((value) => value + 1);
  const reset = () => { setCursor(undefined); setCursorHistory([]); refresh(); };
  const applySearch = (event: FormEvent) => { event.preventDefault(); setSearch(searchInput.trim()); setCursor(undefined); setCursorHistory([]); };
  const selectType = (value: ServiceAccountType) => { setAccountType(value); setCursor(undefined); setCursorHistory([]); setSelected(undefined); };
  const performStatus = async () => { if (!statusAction) return; try { await client.setStatus(statusAction.account.userId, statusAction.next); setNotice(i18n.text(statusAction.next === "active" ? "serviceAccountEnabled" : "serviceAccountDisabled")); setSelected(undefined); setStatusAction(undefined); reset(); } catch (error) { setActionFailure(asFailure(error)); setStatusAction(undefined); } };
  const prepareStatus = async (account: ServiceAccount) => { const next = account.status === "active" ? "disabled" : "active"; if (next === "active") { setStatusAction({ account, next }); return; } try { setStatusAction({ account, next, impact: await client.disableImpact(account.userId) }); } catch (error) { setActionFailure(asFailure(error)); } };
  const afterDetailMutation = () => { refresh(); setNotice(i18n.text("serviceAccountUpdated")); };

  return (
    <main className="pi-page" lang={i18n.locale} data-product-list-page>
      <header className="pi-page-header"><PageIntro title={i18n.text("serviceAccountsTitle")} description={i18n.text("serviceAccountsDescription")}
          help={i18n.text("serviceAccountAuthorityTitle")} scope={i18n.text("noHumanPassword")}>
          <p>{i18n.text("serviceAccountAuthorityBody")}</p>
        </PageIntro><Button variant="primary" disabled={!mayCreate || organizations.length === 0} onClick={() => setCreateOpen(true)} data-product-list-editor-trigger="create"><Plus size={17} />{i18n.text("createServiceAccount")}</Button></header>
      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 size={18} />{notice}<Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
      {actionFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle size={17} />{serviceFailure(actionFailure, i18n)}</div> : null}
      <div data-praxis-tabs role="tablist" aria-label={i18n.text("serviceAccountType")}>
          <Button unstyled role="tab" id="account-service" aria-controls="account-panel" tabIndex={accountType === "service" ? 0 : -1} aria-selected={accountType === "service"} onClick={() => selectType("service")}>{i18n.text("serviceAccountTypeService")}</Button>
          <Button unstyled role="tab" id="account-automation" aria-controls="account-panel" tabIndex={accountType === "automation" ? 0 : -1} aria-selected={accountType === "automation"} onClick={() => selectType("automation")}>{i18n.text("serviceAccountTypeAutomation")}</Button>
        </div>
      <section className="pi-workspace" data-product-list-primary id="account-panel" role="tabpanel" aria-labelledby={`account-${accountType}`}>
        <div className="pi-toolbar" data-product-list-query>
          <form className="pi-search" role="search" onSubmit={applySearch}>
            <Input unstyled value={searchInput} maxLength={256} onChange={(event) => setSearchInput(event.target.value)}
              placeholder={i18n.text("serviceAccountSearchPlaceholder")} aria-label={i18n.text("serviceAccountSearchLabel")} />
            {searchInput || search ? <Button unstyled type="button" aria-label={i18n.text("clearSearch")} onClick={() => {
              setSearchInput("");
              setSearch("");
              setCursor(undefined);
              setCursorHistory([]);
            }}><X size={15} aria-hidden="true" /></Button> : null}
            <Button unstyled type="submit" aria-label={i18n.text("submitSearch")}><Search size={16} aria-hidden="true" /></Button>
          </form>
          <label className="pi-filter"><span>{i18n.text("status")}</span><Select value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setCursor(undefined); setCursorHistory([]); }}><SelectOption value="all">{i18n.text("allStatuses")}</SelectOption><SelectOption value="active">{i18n.text("active")}</SelectOption><SelectOption value="disabled">{i18n.text("memberDisabledStatus")}</SelectOption></Select></label>
          <span className="pi-current-page">{i18n.text("serviceAccountCount", { visible: page.items.length, total: page.total })}</span>
          <Button variant="ghost" onClick={refresh}><RefreshCw size={16} />{i18n.text("refresh")}</Button>
        </div>
        <div className="pi-table-region" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <PageState title={i18n.text("serviceAccountsLoading")} /> : null}
          {loadState === "denied" ? <PageState title={i18n.text("serviceAccountsForbidden")} danger /> : null}
          {loadState === "error" ? <PageState title={serviceFailure(failure, i18n)} danger /> : null}
          {loadState === "ready" && page.items.length === 0 ? <PageState title={search || status !== "all" ? i18n.text("serviceAccountNoMatchesTitle") : i18n.text("serviceAccountEmptyTitle")} body={search || status !== "all" ? i18n.text("serviceAccountNoMatchesBody") : i18n.text("serviceAccountEmptyBody")} /> : null}
          {loadState === "ready" && page.items.length > 0 ? <><table className="pi-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.id} tabIndex={0} onClick={() => setSelected((current) => (current?.userId === row.original.userId ? undefined : row.original))} onKeyDown={(event) => { if (event.key === "Enter") setSelected((current) => (current?.userId === row.original.userId ? undefined : row.original)); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-card-list">{page.items.map((account) => <Button unstyled className="pi-account-card" key={account.userId} onClick={() => setSelected(account)}><span><strong>{account.name}</strong><small>{account.email}</small></span><AccountStatus status={account.status} i18n={i18n} /></Button>)}</div></> : null}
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
              setCursorHistory((value) => [...value, cursor]);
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

      <Dialog open={selected !== undefined} onOpenChange={(open) => { if (!open) setSelected(undefined); }}><DialogContent kind="drawer" title={selected?.name ?? i18n.text("serviceAccountDetails")} description={selected?.email} closeLabel={i18n.text("close")}>
        {selected ? <div className="pi-service-drawer">
          {host.openSigningKeys && host.hasCapability(workloadKeyPermissions.read) && (
            <section className="pi-section-heading pi-linked-keys">
              <h3>{i18n.text("pageTitle")}</h3>
              <Button type="button" onClick={() => host.openSigningKeys?.(selected.userId)}>
                {i18n.text("manageLinkedKeys")}
              </Button>
            </section>
          )}
          <section className="pi-detail-section"><div className="pi-detail-grid"><Detail label={i18n.text("serviceAccountIdentifier")} value={selected.userId} /><Detail label={i18n.text("serviceAccountType")} value={i18n.text(selected.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation")} /><Detail label={i18n.text("memberOrganization")} value={selected.organizationId ? organizationNames.get(selected.organizationId) ?? selected.organizationId : i18n.text("notAssigned")} /><Detail label={i18n.text("status")} value={i18n.text(selected.status === "active" ? "active" : "memberDisabledStatus")} /></div><div className="pi-dialog-actions"><Button variant={selected.status === "active" ? "danger" : "secondary"} disabled={selected.status === "active" ? !mayDisable : !mayEnable} onClick={() => void prepareStatus(selected)}>{i18n.text(selected.status === "active" ? "disableServiceAccount" : "enableServiceAccount")}</Button></div></section>
          {detailsLoading ? <PageState title={i18n.text("serviceAccountDetailsLoading")} /> : details.error ? <div className="pi-inline-error"><AlertTriangle size={16} />{serviceFailure(details.error, i18n)}</div> : <>
            <section className="pi-detail-section"><div className="pi-section-heading"><span className="praxis-title"><h3>{i18n.text("serviceRoles")}</h3><praxis-tip label={i18n.text("serviceRoles")} text={i18n.text("serviceRolesHelp")} /></span><Button disabled={!mayAssignRole || !details.schemaHash || selected.status !== "active"} onClick={() => setRoleOpen(true)}><Plus size={15} />{i18n.text("assignRole")}</Button></div>{details.assignments.length === 0 ? <p className="pi-muted">{i18n.text("noServiceRoles")}</p> : <div className="pi-role-chip-list">{details.assignments.map((assignment) => <span className="pi-role-chip" key={assignment.roleId}><span><strong title={assignment.roleId}>{roleLabels.get(assignment.roleId) ?? assignment.roleId}</strong><small>{assignment.status ?? i18n.text("active")}</small></span>{mayRevokeRole ? <Button unstyled aria-label={i18n.text("revokeRole")} onClick={() => setRevokeRoleTarget(assignment)}><Trash2 size={14} /></Button> : null}</span>)}</div>}</section>
            <section className="pi-detail-section"><h3>{i18n.text("effectiveAccess")}</h3>{details.effective ? <div className="pi-effective-summary"><span>{i18n.text("effectiveRoleCount", { count: details.effective.roleKeys.length })}</span><span>{i18n.text("effectivePermissionCount", { count: details.effective.permissionKeys.length })}</span><span>{i18n.text("effectiveFieldCount", { count: details.effective.fieldAccessCount })}</span>{details.effective.authorizationRevision ? <code>{details.effective.authorizationRevision}</code> : null}</div> : <p className="pi-muted">{i18n.text("effectiveAccessUnavailable")}</p>}</section>
          </>}
        </div> : null}
      </DialogContent></Dialog>

      <ServiceAccountCreateDialog open={createOpen} onOpenChange={setCreateOpen} i18n={i18n} organizations={organizations} type={accountType} onSave={async (input) => { const created = await client.create(input); setCreateOpen(false); selectType(created.accountType); setNotice(i18n.text("serviceAccountCreated")); reset(); setSelected(created); }} />
      {selected ? <RoleAssignDialog open={roleOpen} onOpenChange={setRoleOpen} roles={details.roles.filter((role) => !details.assignments.some((assignment) => assignment.roleId === role.roleId))} schemaHash={details.schemaHash} i18n={i18n} onSave={async (input) => { await client.assignRole(selected.userId, input); setRoleOpen(false); afterDetailMutation(); }} /> : null}
      <ConfirmDialog open={statusAction !== undefined} title={i18n.text(statusAction?.next === "active" ? "enableServiceAccountTitle" : "disableServiceAccountTitle")} description={statusAction?.next === "active" ? i18n.text("enableServiceAccountDescription") : i18n.text("disableServiceAccountDescription")} detail={statusAction?.impact ? i18n.text("disableServiceAccountImpact", { sessions: yesNo(statusAction.impact.sessionsWillBeRevoked, i18n), roles: statusAction.impact.activeRoleCount, profiles: statusAction.impact.profileBindingCount }) : undefined} action={i18n.text(statusAction?.next === "active" ? "enableServiceAccount" : "disableServiceAccount")} danger={statusAction?.next !== "active"} onCancel={() => setStatusAction(undefined)} onConfirm={() => void performStatus()} i18n={i18n} />
      {selected ? <RoleRevokeDialog value={revokeRoleTarget} open={revokeRoleTarget !== undefined} i18n={i18n} onCancel={() => setRevokeRoleTarget(undefined)} onConfirm={async (reason) => { if (!revokeRoleTarget) return; await client.revokeRole(selected.userId, revokeRoleTarget.roleId, reason); setRevokeRoleTarget(undefined); afterDetailMutation(); }} /> : null}
    </main>
  );
}

function ServiceAccountCreateDialog({ open, onOpenChange, organizations, type, i18n, onSave }: { open: boolean; onOpenChange(value: boolean): void; organizations: OrganizationUnit[]; type: ServiceAccountType; i18n: Translator; onSave(input: { name: string; email: string; accountType: ServiceAccountType; organizationId: string }): Promise<void> }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [accountType, setAccountType] = useState(type); const [organizationId, setOrganizationId] = useState(""); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; organization?: string }>({});
  useEffect(() => { if (open) { setName(""); setEmail(""); setAccountType(type); setOrganizationId(organizations.length === 1 ? organizations[0]!.organizationUnitId : ""); setError(""); setFieldErrors({}); } }, [open, organizations, type]);
  const submit = async (event: FormEvent) => { event.preventDefault(); const next: { name?: string; email?: string; organization?: string } = {}; if (!plain(name, 1, 256)) next.name = i18n.text("invalidMemberName"); if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email.trim()) || email.length > 320) next.email = i18n.text("invalidMemberEmail"); if (!organizationId) next.organization = i18n.text("memberOrganizationRequired"); setFieldErrors(next); if (Object.keys(next).length > 0) { setError(i18n.text("invalidServiceAccountForm")); return; } setSaving(true); try { await onSave({ name: name.trim(), email: email.trim(), accountType, organizationId }); } catch (cause) { setError(serviceFailure(asFailure(cause), i18n)); } finally { setSaving(false); } };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent editor="create" title={i18n.text("createServiceAccountTitle")} description={i18n.text("createServiceAccountDescription")} closeLabel={i18n.text("close")}>
        <form className="pi-form pi-dialog-editor-form" noValidate onSubmit={(event) => void submit(event)}>
          <div className="pi-dialog-scroll" data-product-list-editor-scroll>
            <Field label={i18n.text("serviceAccountName")} error={fieldErrors.name} htmlFor="service-name"><Input id="service-name" value={name} maxLength={256} onChange={(event) => setName(event.target.value)} /></Field>
            <Field label={i18n.text("serviceAccountEmail")} error={fieldErrors.email} htmlFor="service-email"><Input id="service-email" type="email" value={email} maxLength={320} onChange={(event) => setEmail(event.target.value)} /></Field>
            <Field label={i18n.text("serviceAccountType")} htmlFor="service-type"><Select id="service-type" value={accountType} onChange={(event) => setAccountType(event.target.value as ServiceAccountType)}><SelectOption value="service">{i18n.text("serviceAccountTypeService")}</SelectOption><SelectOption value="automation">{i18n.text("serviceAccountTypeAutomation")}</SelectOption></Select></Field>
            <Field label={i18n.text("memberOrganization")} error={fieldErrors.organization} htmlFor="service-org"><praxis-choice config={{ inputId: "service-org", label: i18n.text("memberOrganization"), value: organizationId, placeholder: i18n.text("selectOrganization"), options: organizationChoices(organizations), onPick: setOrganizationId }} /></Field>
            <div className="pi-warning"><AlertTriangle size={16} /><span>{i18n.text("serviceAccountNoPasswordWarning")}</span></div>
            {error ? <div className="pi-inline-error">{error}</div> : null}
          </div>
          <div className="pi-dialog-actions" data-product-list-editor-actions>
            <Button type="button" onClick={() => onOpenChange(false)} disabled={saving} data-product-list-editor-cancel>{i18n.text("cancel")}</Button>
            <Button type="submit" variant="primary" disabled={saving} data-product-list-editor-submit>{saving ? i18n.text("savingMember") : i18n.text("createServiceAccount")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RoleAssignDialog({ open, onOpenChange, roles, schemaHash, i18n, onSave }: { open: boolean; onOpenChange(value: boolean): void; roles: AssignableServiceRole[]; schemaHash?: string; i18n: Translator; onSave(input: { roleId: string; reason: string; validUntil?: string; schemaHash: string }): Promise<void> }) {
  const [roleId, setRoleId] = useState(""); const [reason, setReason] = useState(""); const [validUntil, setValidUntil] = useState(""); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) { setRoleId(""); setReason(""); setValidUntil(""); setError(""); } }, [open, roles]);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!roleId || !schemaHash || !plain(reason, 3, 512)) { setError(i18n.text("invalidServiceRoleForm")); return; } setSaving(true); try { await onSave({ roleId, reason: reason.trim(), schemaHash, ...(validUntil ? { validUntil: new Date(validUntil).toISOString() } : {}) }); } catch (cause) { setError(serviceFailure(asFailure(cause), i18n)); } finally { setSaving(false); } };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent title={i18n.text("assignRoleTitle")} description={i18n.text("assignRoleDescription")} closeLabel={i18n.text("close")}><form className="pi-form" onSubmit={(event) => void submit(event)}><Field label={i18n.text("role")} htmlFor="service-role">{roles.length > 5 ? <praxis-choice config={{ inputId: "service-role", label: i18n.text("role"), value: roleId, options: roles.map(role => ({ value: role.roleId, label: role.label, detail: role.key })), onPick: setRoleId }} /> : <Select id="service-role" value={roleId} onChange={(event) => setRoleId(event.target.value)}><SelectOption value="">{i18n.text("pickRole")}</SelectOption>{roles.map((role) => <SelectOption key={role.roleId} value={role.roleId}>{role.label} ({role.key})</SelectOption>)}</Select>}</Field><Field label={i18n.text("roleValidUntil")} help={i18n.text("roleValidUntilHelp")} htmlFor="service-role-until"><Input id="service-role-until" type="datetime-local" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} /></Field><Field label={i18n.text("businessReason")} htmlFor="service-role-reason"><Input id="service-role-reason" value={reason} maxLength={512} onChange={(event) => setReason(event.target.value)} /></Field>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving || !roleId}>{i18n.text("assignRole")}</Button></div></form></DialogContent></Dialog>;
}

function RoleRevokeDialog({ value, open, onCancel, onConfirm, i18n }: { value?: ServiceRoleAssignment; open: boolean; onCancel(): void; onConfirm(reason: string): Promise<void>; i18n: Translator }) { const [reason, setReason] = useState(""); const [error, setError] = useState(""); useEffect(() => { if (open) { setReason(""); setError(""); } }, [open]); return <AlertDialog open={open}><AlertDialogContent title={i18n.text("revokeRoleTitle")} description={i18n.text("revokeRoleDescription", { role: value?.roleId ?? "" })}><Field label={i18n.text("businessReason")} htmlFor="role-revoke-reason"><Input id="role-revoke-reason" value={reason} maxLength={512} onChange={(event) => setReason(event.target.value)} /></Field>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><AlertDialogCancel asChild><Button onClick={onCancel}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" onClick={(event) => { event.preventDefault(); if (!plain(reason, 3, 512)) { setError(i18n.text("invalidServiceRoleForm")); return; } void onConfirm(reason).catch((cause) => setError(serviceFailure(asFailure(cause), i18n))); }}>{i18n.text("revokeRole")}</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog>; }

function ConfirmDialog({ open, title, description, detail, action, danger, onCancel, onConfirm, i18n }: { open: boolean; title: string; description: string; detail?: string; action: string; danger?: boolean; onCancel(): void; onConfirm(): void; i18n: Translator }) { return <AlertDialog open={open}><AlertDialogContent title={title} description={description}>{detail ? <p className="pi-impact-summary">{detail}</p> : null}<div className="pi-dialog-actions"><AlertDialogCancel asChild><Button onClick={onCancel}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{action}</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog>; }
function AccountStatus({ status, i18n }: { status: ServiceAccountStatus; i18n: Translator }) { return <Badge tone={status === "active" ? "success" : "danger"}>{i18n.text(status === "active" ? "active" : "memberDisabledStatus")}</Badge>; }
function Detail({ label, value }: { label: string; value: string }) { return <div className="pi-detail-item"><span>{label}</span><strong>{value}</strong></div>; }
function PageState({ title, body, danger }: { title: string; body?: string; danger?: boolean }) { return <div className={`pi-state ${danger ? "pi-state--error" : ""}`}><h3>{title}</h3>{body ? <p>{body}</p> : null}</div>; }
function asFailure(error: unknown): ApiFailure { return error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"); }
function serviceFailure(error: ApiFailure | undefined, i18n: Translator): string { if (!error) return i18n.text("genericServiceAccountError"); if (error.status === 401) return i18n.text("memberSessionExpired"); if (error.status === 403) return i18n.text("serviceAccountsForbidden"); if (error.status === 404) return i18n.text("serviceAccountNotFound"); if (error.status === 409 || error.status === 412) return i18n.text("serviceAccountConflict"); return i18n.text("genericServiceAccountError"); }
function yesNo(value: boolean, i18n: Translator): string { return i18n.text(value ? "yes" : "no"); }
function plain(value: string, minimum: number, maximum: number): boolean { const trimmed = value.trim(); return trimmed.length >= minimum && trimmed.length <= maximum && !/[\u0000\r\n<>]/.test(trimmed); }
