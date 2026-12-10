import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, Bot, CheckCircle2, ChevronLeft, ChevronRight, Copy, KeyRound, MoreHorizontal, Plus, RefreshCw, Search, ShieldCheck, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ApiFailure } from "./api";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, Badge, Button, Dialog, DialogContent, Field, Input, Select } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import { OrganizationClient, organizationPermissions, type OrganizationUnit } from "./organizations-api";
import {
  ServiceAccountClient,
  serviceAccountPermissions,
  type AssignableServiceRole,
  type ServiceAccount,
  type ServiceAccountPage,
  type ServiceAccountStatus,
  type ServiceAccountType,
  type ServiceCredential,
  type ServiceCredentialGrant,
  type ServiceCredentialSecret,
  type ServiceDisableImpact,
  type ServiceEffectiveAccess,
  type ServiceRoleAssignment,
} from "./service-accounts-api";

type LoadState = "loading" | "ready" | "error" | "denied";
type DetailState = { credentials: ServiceCredential[]; assignments: ServiceRoleAssignment[]; roles: AssignableServiceRole[]; schemaHash?: string; effective?: ServiceEffectiveAccess; error?: ApiFailure };

const emptyDetails: DetailState = { credentials: [], assignments: [], roles: [] };

export function ServiceAccountsPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => new ServiceAccountClient(host), [host]);
  const organizationClient = useMemo(() => new OrganizationClient(host), [host]);
  const mayRead = host.hasCapability(serviceAccountPermissions.search);
  const mayCreate = host.hasCapability(serviceAccountPermissions.create) && host.hasCapability(organizationPermissions.read);
  const mayCredentials = host.hasCapability(serviceAccountPermissions.credentialList);
  const mayCreateCredential = host.hasCapability(serviceAccountPermissions.credentialCreate);
  const mayRotateCredential = host.hasCapability(serviceAccountPermissions.credentialRotate);
  const mayRevokeCredential = host.hasCapability(serviceAccountPermissions.credentialRevoke);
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
  const [revision, setRevision] = useState(0);
  const [organizations, setOrganizations] = useState<OrganizationUnit[]>([]);
  const [selected, setSelected] = useState<ServiceAccount>();
  const [details, setDetails] = useState<DetailState>(emptyDetails);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [secret, setSecret] = useState<ServiceCredentialSecret>();
  const [statusAction, setStatusAction] = useState<{ account: ServiceAccount; next: ServiceAccountStatus; impact?: ServiceDisableImpact }>();
  const [rotateTarget, setRotateTarget] = useState<ServiceCredential>();
  const [revokeCredentialTarget, setRevokeCredentialTarget] = useState<ServiceCredential>();
  const [revokeRoleTarget, setRevokeRoleTarget] = useState<ServiceRoleAssignment>();
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);

  useEffect(() => {
    const sequence = ++requestSequence.current;
    const controller = new AbortController();
    setFailure(undefined);
    if (!mayRead) { setLoadState("denied"); setPage({ items: [], total: 0, hasNext: false }); return () => controller.abort(); }
    setLoadState("loading");
    void client.list({ type: accountType, after: cursor, search, ...(status === "all" ? {} : { status }) }, controller.signal)
      .then((value) => { if (sequence === requestSequence.current && !controller.signal.aborted) { setPage(value); setLoadState("ready"); } })
      .catch((error: unknown) => { if (sequence !== requestSequence.current || controller.signal.aborted) return; const api = asFailure(error); setFailure(api); setLoadState(api.status === 403 ? "denied" : "error"); });
    return () => controller.abort();
  }, [accountType, client, cursor, mayRead, revision, search, status]);

  useEffect(() => {
    if (!mayCreate) { setOrganizations([]); return; }
    const controller = new AbortController();
    void organizationClient.list(controller.signal).then((items) => setOrganizations(items.filter((item) => item.status === "active"))).catch(() => { if (!controller.signal.aborted) setOrganizations([]); });
    return () => controller.abort();
  }, [mayCreate, organizationClient]);

  useEffect(() => {
    if (!selected) { setDetails(emptyDetails); return; }
    let cancelled = false;
    setDetailsLoading(true);
    const credentials = mayCredentials ? client.credentials(selected.userId) : Promise.resolve([]);
    const assignments = mayRoles ? client.roleAssignments(selected.userId) : Promise.resolve({ items: [], schemaHash: undefined });
    const roles = mayAssignRole ? client.assignableRoles(selected.userId) : Promise.resolve([]);
    const effective = mayEffective ? client.effectiveAccess(selected.userId) : Promise.resolve(undefined);
    void Promise.all([credentials, assignments, roles, effective]).then(([credentialItems, assignmentResult, roleItems, effectiveResult]) => {
      if (!cancelled) setDetails({ credentials: credentialItems, assignments: assignmentResult.items, roles: roleItems, ...(assignmentResult.schemaHash ? { schemaHash: assignmentResult.schemaHash } : {}), ...(effectiveResult ? { effective: effectiveResult } : {}) });
    }).catch((error: unknown) => { if (!cancelled) setDetails({ ...emptyDetails, error: asFailure(error) }); }).finally(() => { if (!cancelled) setDetailsLoading(false); });
    return () => { cancelled = true; };
  }, [client, mayAssignRole, mayCredentials, mayEffective, mayRoles, revision, selected]);

  const organizationNames = useMemo(() => new Map(organizations.map((item) => [item.organizationUnitId, item.name])), [organizations]);
  const columns = useMemo<ColumnDef<ServiceAccount>[]>(() => [
    { accessorKey: "name", header: i18n.text("serviceAccount"), cell: ({ row }) => <span className="pi-member-name"><i><Bot size={15} /></i><span><strong>{row.original.name}</strong><small>{row.original.email}</small></span></span> },
    { accessorKey: "accountType", header: i18n.text("serviceAccountType"), cell: ({ row }) => i18n.text(row.original.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation") },
    { id: "organization", header: i18n.text("memberOrganization"), cell: ({ row }) => row.original.organizationId ? organizationNames.get(row.original.organizationId) ?? row.original.organizationId : i18n.text("notAssigned") },
    { accessorKey: "status", header: i18n.text("status"), cell: ({ row }) => <AccountStatus status={row.original.status} i18n={i18n} /> },
    { accessorKey: "updatedAtMillis", header: i18n.text("updated"), cell: ({ getValue }) => <span className="pi-date">{i18n.date(Number(getValue()))}</span> },
    { id: "actions", header: () => <span className="pi-sr-only">{i18n.text("actions")}</span>, cell: ({ row }) => <Button variant="ghost" className="pi-row-action" aria-label={i18n.text("serviceAccountDetails")} onClick={(event) => { event.stopPropagation(); setSelected(row.original); }}><MoreHorizontal size={18} /></Button> },
  ], [i18n, organizationNames]);
  const table = useReactTable({ data: page.items, columns, getCoreRowModel: getCoreRowModel() });

  const refresh = () => setRevision((value) => value + 1);
  const reset = () => { setCursor(undefined); setCursorHistory([]); refresh(); };
  const applySearch = (event: FormEvent) => { event.preventDefault(); setSearch(searchInput.trim()); setCursor(undefined); setCursorHistory([]); };
  const selectType = (value: ServiceAccountType) => { setAccountType(value); setCursor(undefined); setCursorHistory([]); setSelected(undefined); };
  const performStatus = async () => { if (!statusAction) return; try { await client.setStatus(statusAction.account.userId, statusAction.next); setNotice(i18n.text(statusAction.next === "active" ? "serviceAccountEnabled" : "serviceAccountDisabled")); setSelected(undefined); setStatusAction(undefined); reset(); } catch (error) { setActionFailure(asFailure(error)); setStatusAction(undefined); } };
  const prepareStatus = async (account: ServiceAccount) => { const next = account.status === "active" ? "disabled" : "active"; if (next === "active") { setStatusAction({ account, next }); return; } try { setStatusAction({ account, next, impact: await client.disableImpact(account.userId) }); } catch (error) { setActionFailure(asFailure(error)); } };
  const afterDetailMutation = () => { refresh(); setNotice(i18n.text("serviceAccountUpdated")); };

  return (
    <main className="pi-page" lang={i18n.locale}>
      <header className="pi-page-header"><div><p className="pi-eyebrow">Praxis Identity</p><h1>{i18n.text("serviceAccountsTitle")}</h1><p className="pi-page-description">{i18n.text("serviceAccountsDescription")}</p></div><Button variant="primary" disabled={!mayCreate || organizations.length === 0} onClick={() => setCreateOpen(true)}><Plus size={17} />{i18n.text("createServiceAccount")}</Button></header>
      <section className="pi-authority"><ShieldCheck size={19} /><div><h2>{i18n.text("serviceAccountAuthorityTitle")}</h2><p>{i18n.text("serviceAccountAuthorityBody")}</p></div><span className="pi-read-only"><KeyRound size={14} />{i18n.text("noHumanPassword")}</span></section>
      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 size={18} />{notice}<button onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</button></div> : null}
      {actionFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle size={17} />{serviceFailure(actionFailure, i18n)}</div> : null}
      <section className="pi-workspace">
        <div className="pi-account-tabs" role="tablist" aria-label={i18n.text("serviceAccountType")}>
          <button role="tab" aria-selected={accountType === "service"} onClick={() => selectType("service")}>{i18n.text("serviceAccountTypeService")}</button>
          <button role="tab" aria-selected={accountType === "automation"} onClick={() => selectType("automation")}>{i18n.text("serviceAccountTypeAutomation")}</button>
        </div>
        <div className="pi-toolbar">
          <form className="pi-search" onSubmit={applySearch}><Search size={16} /><input value={searchInput} maxLength={256} onChange={(event) => setSearchInput(event.target.value)} placeholder={i18n.text("serviceAccountSearchPlaceholder")} aria-label={i18n.text("serviceAccountSearchLabel")} /></form>
          <label className="pi-filter"><span>{i18n.text("status")}</span><Select value={status} onChange={(event) => { setStatus(event.target.value as typeof status); setCursor(undefined); setCursorHistory([]); }}><option value="all">{i18n.text("allStatuses")}</option><option value="active">{i18n.text("active")}</option><option value="disabled">{i18n.text("memberDisabledStatus")}</option></Select></label>
          <span className="pi-current-page">{i18n.text("serviceAccountCount", { visible: page.items.length, total: page.total })}</span>
          <Button variant="ghost" onClick={refresh}><RefreshCw size={16} />{i18n.text("refresh")}</Button>
        </div>
        <div className="pi-table-region" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <PageState title={i18n.text("serviceAccountsLoading")} /> : null}
          {loadState === "denied" ? <PageState title={i18n.text("serviceAccountsForbidden")} danger /> : null}
          {loadState === "error" ? <PageState title={serviceFailure(failure, i18n)} danger /> : null}
          {loadState === "ready" && page.items.length === 0 ? <PageState title={search || status !== "all" ? i18n.text("serviceAccountNoMatchesTitle") : i18n.text("serviceAccountEmptyTitle")} body={search || status !== "all" ? i18n.text("serviceAccountNoMatchesBody") : i18n.text("serviceAccountEmptyBody")} /> : null}
          {loadState === "ready" && page.items.length > 0 ? <><table className="pi-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.id} tabIndex={0} onClick={() => setSelected(row.original)} onKeyDown={(event) => { if (event.key === "Enter") setSelected(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-card-list">{page.items.map((account) => <button className="pi-account-card" key={account.userId} onClick={() => setSelected(account)}><span><strong>{account.name}</strong><small>{account.email}</small></span><AccountStatus status={account.status} i18n={i18n} /></button>)}</div></> : null}
        </div>
        <div className="pi-pagination"><Button variant="ghost" disabled={cursorHistory.length === 0} onClick={() => { const history = [...cursorHistory]; setCursor(history.pop()); setCursorHistory(history); }}><ChevronLeft size={16} />{i18n.text("previousPage")}</Button><Button variant="ghost" disabled={!page.hasNext || !page.nextCursor} onClick={() => { setCursorHistory((value) => [...value, cursor]); setCursor(page.nextCursor); }}><ChevronRight size={16} />{i18n.text("nextPage")}</Button></div>
      </section>

      <Dialog open={selected !== undefined} onOpenChange={(open) => { if (!open) setSelected(undefined); }}><DialogContent kind="drawer" title={selected?.name ?? i18n.text("serviceAccountDetails")} description={selected?.email} closeLabel={i18n.text("close")}>
        {selected ? <div className="pi-service-drawer">
          <section className="pi-detail-section"><div className="pi-detail-grid"><Detail label={i18n.text("serviceAccountIdentifier")} value={selected.userId} /><Detail label={i18n.text("serviceAccountType")} value={i18n.text(selected.accountType === "service" ? "serviceAccountTypeService" : "serviceAccountTypeAutomation")} /><Detail label={i18n.text("memberOrganization")} value={selected.organizationId ? organizationNames.get(selected.organizationId) ?? selected.organizationId : i18n.text("notAssigned")} /><Detail label={i18n.text("status")} value={i18n.text(selected.status === "active" ? "active" : "memberDisabledStatus")} /></div><div className="pi-dialog-actions"><Button variant={selected.status === "active" ? "danger" : "secondary"} disabled={selected.status === "active" ? !mayDisable : !mayEnable} onClick={() => void prepareStatus(selected)}>{i18n.text(selected.status === "active" ? "disableServiceAccount" : "enableServiceAccount")}</Button></div></section>
          {detailsLoading ? <PageState title={i18n.text("serviceAccountDetailsLoading")} /> : details.error ? <div className="pi-inline-error"><AlertTriangle size={16} />{serviceFailure(details.error, i18n)}</div> : <>
            <section className="pi-detail-section"><div className="pi-section-heading"><div><h3>{i18n.text("serviceCredentials")}</h3><p>{i18n.text("serviceCredentialHelp")}</p></div><Button disabled={!mayCreateCredential || selected.status !== "active"} onClick={() => setCredentialOpen(true)}><Plus size={15} />{i18n.text("issueCredential")}</Button></div>{details.credentials.length === 0 ? <p className="pi-muted">{i18n.text("noServiceCredentials")}</p> : <div className="pi-credential-list">{details.credentials.map((credential) => <CredentialRow key={credential.credentialId} value={credential} i18n={i18n} onRotate={mayRotateCredential && credential.status === "active" ? () => setRotateTarget(credential) : undefined} onRevoke={mayRevokeCredential && credential.status === "active" ? () => setRevokeCredentialTarget(credential) : undefined} />)}</div>}</section>
            <section className="pi-detail-section"><div className="pi-section-heading"><div><h3>{i18n.text("serviceRoles")}</h3><p>{i18n.text("serviceRolesHelp")}</p></div><Button disabled={!mayAssignRole || !details.schemaHash || selected.status !== "active"} onClick={() => setRoleOpen(true)}><Plus size={15} />{i18n.text("assignRole")}</Button></div>{details.assignments.length === 0 ? <p className="pi-muted">{i18n.text("noServiceRoles")}</p> : <div className="pi-role-chip-list">{details.assignments.map((assignment) => <span className="pi-role-chip" key={assignment.roleId}><span><strong>{assignment.roleId}</strong><small>{assignment.status ?? i18n.text("active")}</small></span>{mayRevokeRole ? <button aria-label={i18n.text("revokeRole")} onClick={() => setRevokeRoleTarget(assignment)}><Trash2 size={14} /></button> : null}</span>)}</div>}</section>
            <section className="pi-detail-section"><h3>{i18n.text("effectiveAccess")}</h3>{details.effective ? <div className="pi-effective-summary"><span>{i18n.text("effectiveRoleCount", { count: details.effective.roleKeys.length })}</span><span>{i18n.text("effectivePermissionCount", { count: details.effective.permissionKeys.length })}</span><span>{i18n.text("effectiveFieldCount", { count: details.effective.fieldAccessCount })}</span>{details.effective.authorizationRevision ? <code>{details.effective.authorizationRevision}</code> : null}</div> : <p className="pi-muted">{i18n.text("effectiveAccessUnavailable")}</p>}</section>
          </>}
        </div> : null}
      </DialogContent></Dialog>

      <ServiceAccountCreateDialog open={createOpen} onOpenChange={setCreateOpen} i18n={i18n} organizations={organizations} type={accountType} onSave={async (input) => { const created = await client.create(input); setCreateOpen(false); selectType(created.accountType); setNotice(i18n.text("serviceAccountCreated")); reset(); setSelected(created); }} />
      {selected ? <CredentialCreateDialog open={credentialOpen} onOpenChange={setCredentialOpen} account={selected} i18n={i18n} onSave={async (input) => { const created = await client.createCredential(selected.userId, input); setCredentialOpen(false); setSecret(created); afterDetailMutation(); }} /> : null}
      {selected ? <RoleAssignDialog open={roleOpen} onOpenChange={setRoleOpen} roles={details.roles.filter((role) => !details.assignments.some((assignment) => assignment.roleId === role.roleId))} schemaHash={details.schemaHash} i18n={i18n} onSave={async (input) => { await client.assignRole(selected.userId, input); setRoleOpen(false); afterDetailMutation(); }} /> : null}
      <SecretDialog value={secret} open={secret !== undefined} onClose={() => setSecret(undefined)} i18n={i18n} />
      <ConfirmDialog open={statusAction !== undefined} title={i18n.text(statusAction?.next === "active" ? "enableServiceAccountTitle" : "disableServiceAccountTitle")} description={statusAction?.next === "active" ? i18n.text("enableServiceAccountDescription") : i18n.text("disableServiceAccountDescription")} detail={statusAction?.impact ? i18n.text("disableServiceAccountImpact", { sessions: yesNo(statusAction.impact.sessionsWillBeRevoked, i18n), roles: statusAction.impact.activeRoleCount, profiles: statusAction.impact.profileBindingCount }) : undefined} action={i18n.text(statusAction?.next === "active" ? "enableServiceAccount" : "disableServiceAccount")} danger={statusAction?.next !== "active"} onCancel={() => setStatusAction(undefined)} onConfirm={() => void performStatus()} i18n={i18n} />
      <ConfirmDialog open={rotateTarget !== undefined} title={i18n.text("rotateCredentialTitle")} description={i18n.text("rotateCredentialDescription")} action={i18n.text("rotateCredential")} danger onCancel={() => setRotateTarget(undefined)} onConfirm={() => { if (!selected || !rotateTarget) return; void client.rotateCredential(selected.userId, rotateTarget.credentialId).then((created) => { setRotateTarget(undefined); setSecret(created); afterDetailMutation(); }).catch((error) => { setRotateTarget(undefined); setActionFailure(asFailure(error)); }); }} i18n={i18n} />
      <ConfirmDialog open={revokeCredentialTarget !== undefined} title={i18n.text("revokeCredentialTitle")} description={i18n.text("revokeCredentialDescription")} action={i18n.text("revokeCredential")} danger onCancel={() => setRevokeCredentialTarget(undefined)} onConfirm={() => { if (!selected || !revokeCredentialTarget) return; void client.revokeCredential(selected.userId, revokeCredentialTarget.credentialId).then(() => { setRevokeCredentialTarget(undefined); afterDetailMutation(); }).catch((error) => { setRevokeCredentialTarget(undefined); setActionFailure(asFailure(error)); }); }} i18n={i18n} />
      {selected ? <RoleRevokeDialog value={revokeRoleTarget} open={revokeRoleTarget !== undefined} i18n={i18n} onCancel={() => setRevokeRoleTarget(undefined)} onConfirm={async (reason) => { if (!revokeRoleTarget) return; await client.revokeRole(selected.userId, revokeRoleTarget.roleId, reason); setRevokeRoleTarget(undefined); afterDetailMutation(); }} /> : null}
    </main>
  );
}

function ServiceAccountCreateDialog({ open, onOpenChange, organizations, type, i18n, onSave }: { open: boolean; onOpenChange(value: boolean): void; organizations: OrganizationUnit[]; type: ServiceAccountType; i18n: Translator; onSave(input: { name: string; email: string; accountType: ServiceAccountType; organizationId: string }): Promise<void> }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [accountType, setAccountType] = useState(type); const [organizationId, setOrganizationId] = useState(""); const [saving, setSaving] = useState(false); const [error, setError] = useState("");
  useEffect(() => { if (open) { setName(""); setEmail(""); setAccountType(type); setOrganizationId(organizations[0]?.organizationUnitId ?? ""); setError(""); } }, [open, organizations, type]);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!plain(name, 1, 256) || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email) || !organizationId) { setError(i18n.text("invalidServiceAccountForm")); return; } setSaving(true); try { await onSave({ name: name.trim(), email: email.trim(), accountType, organizationId }); } catch (cause) { setError(serviceFailure(asFailure(cause), i18n)); } finally { setSaving(false); } };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent title={i18n.text("createServiceAccountTitle")} description={i18n.text("createServiceAccountDescription")} closeLabel={i18n.text("close")}><form className="pi-form" onSubmit={(event) => void submit(event)}><Field label={i18n.text("serviceAccountName")} htmlFor="service-name"><Input id="service-name" value={name} maxLength={256} onChange={(event) => setName(event.target.value)} /></Field><Field label={i18n.text("serviceAccountEmail")} htmlFor="service-email"><Input id="service-email" type="email" value={email} maxLength={320} onChange={(event) => setEmail(event.target.value)} /></Field><Field label={i18n.text("serviceAccountType")} htmlFor="service-type"><Select id="service-type" value={accountType} onChange={(event) => setAccountType(event.target.value as ServiceAccountType)}><option value="service">{i18n.text("serviceAccountTypeService")}</option><option value="automation">{i18n.text("serviceAccountTypeAutomation")}</option></Select></Field><Field label={i18n.text("memberOrganization")} htmlFor="service-org"><Select id="service-org" value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>{organizations.map((organization) => <option key={organization.organizationUnitId} value={organization.organizationUnitId}>{organization.name}</option>)}</Select></Field><div className="pi-warning"><AlertTriangle size={16} /><span>{i18n.text("serviceAccountNoPasswordWarning")}</span></div>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving}>{saving ? i18n.text("savingMember") : i18n.text("createServiceAccount")}</Button></div></form></DialogContent></Dialog>;
}

function CredentialCreateDialog({ open, onOpenChange, account, i18n, onSave }: { open: boolean; onOpenChange(value: boolean): void; account: ServiceAccount; i18n: Translator; onSave(input: { label: string; audiences: string[]; grants: ServiceCredentialGrant[]; expiresAt: string }): Promise<void> }) {
  const [label, setLabel] = useState(""); const [audiences, setAudiences] = useState([""]); const [grants, setGrants] = useState<ServiceCredentialGrant[]>([{ resource: "", action: "" }]); const [expiry, setExpiry] = useState(""); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  const maximumExpiry = localDateTimeValue(new Date(Date.now() + 366 * 24 * 60 * 60 * 1000));
  useEffect(() => { if (open) { const date = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); setLabel(""); setAudiences([""]); setGrants([{ resource: "", action: "" }]); setExpiry(localDateTimeValue(date)); setError(""); } }, [open]);
  const submit = async (event: FormEvent) => { event.preventDefault(); const exact = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/; const normalizedAudiences = audiences.map((value) => value.trim()); const normalizedGrants = grants.map((grant) => ({ resource: grant.resource.trim(), action: grant.action.trim() })); const expires = new Date(expiry); const now = Date.now(); if (!plain(label, 1, 120) || normalizedAudiences.length < 1 || normalizedAudiences.length > 16 || normalizedAudiences.some((value) => !exact.test(value)) || new Set(normalizedAudiences).size !== normalizedAudiences.length || normalizedGrants.length < 1 || normalizedGrants.length > 64 || normalizedGrants.some((grant) => !exact.test(grant.resource) || !exact.test(grant.action)) || new Set(normalizedGrants.map((grant) => `${grant.resource}\0${grant.action}`)).size !== normalizedGrants.length || !Number.isFinite(expires.getTime()) || expires.getTime() < now + 5 * 60 * 1000 || expires.getTime() > now + 366 * 24 * 60 * 60 * 1000) { setError(i18n.text("invalidServiceCredentialForm")); return; } setSaving(true); try { await onSave({ label: label.trim(), audiences: normalizedAudiences, grants: normalizedGrants, expiresAt: expires.toISOString() }); } catch (cause) { setError(serviceFailure(asFailure(cause), i18n)); } finally { setSaving(false); } };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent kind="wide" title={i18n.text("issueCredentialTitle")} description={i18n.text("issueCredentialDescription")} closeLabel={i18n.text("close")}><form className="pi-form" onSubmit={(event) => void submit(event)}><Field label={i18n.text("credentialLabel")} htmlFor="credential-label"><Input id="credential-label" value={label} maxLength={120} onChange={(event) => setLabel(event.target.value)} /></Field><Field label={i18n.text("credentialApplication")} help={i18n.text("credentialApplicationHelp")} htmlFor="credential-app"><Input id="credential-app" value={account.userId} readOnly /></Field><div className="pi-structured-list"><div className="pi-section-heading"><strong>{i18n.text("credentialAudiences")}</strong><Button type="button" disabled={audiences.length >= 16} onClick={() => setAudiences((value) => [...value, ""])}>{i18n.text("addAudience")}</Button></div>{audiences.map((audience, index) => <div className="pi-structured-row" key={index}><Input aria-label={`${i18n.text("credentialAudiences")} ${index + 1}`} value={audience} maxLength={128} onChange={(event) => setAudiences((items) => items.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /><Button type="button" variant="ghost" disabled={audiences.length === 1} onClick={() => setAudiences((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</Button></div>)}</div><div className="pi-structured-list"><div className="pi-section-heading"><strong>{i18n.text("credentialGrants")}</strong><Button type="button" disabled={grants.length >= 64} onClick={() => setGrants((value) => [...value, { resource: "", action: "" }])}>{i18n.text("addGrant")}</Button></div>{grants.map((grant, index) => <div className="pi-structured-row pi-grant-row" key={index}><Input aria-label={i18n.text("grantResource")} placeholder={i18n.text("grantResource")} value={grant.resource} maxLength={128} onChange={(event) => setGrants((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, resource: event.target.value } : item))} /><Input aria-label={i18n.text("grantAction")} placeholder={i18n.text("grantAction")} value={grant.action} maxLength={128} onChange={(event) => setGrants((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, action: event.target.value } : item))} /><Button type="button" variant="ghost" disabled={grants.length === 1} onClick={() => setGrants((items) => items.filter((_, itemIndex) => itemIndex !== index))}>×</Button></div>)}</div><Field label={i18n.text("credentialExpiry")} help={i18n.text("credentialExpiryHelp")} htmlFor="credential-expiry"><Input id="credential-expiry" type="datetime-local" value={expiry} max={maximumExpiry} onChange={(event) => setExpiry(event.target.value)} /></Field><div className="pi-warning"><AlertTriangle size={16} /><span>{i18n.text("credentialExactScopeWarning")}</span></div>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving}>{saving ? i18n.text("savingMember") : i18n.text("issueCredential")}</Button></div></form></DialogContent></Dialog>;
}

function RoleAssignDialog({ open, onOpenChange, roles, schemaHash, i18n, onSave }: { open: boolean; onOpenChange(value: boolean): void; roles: AssignableServiceRole[]; schemaHash?: string; i18n: Translator; onSave(input: { roleId: string; reason: string; validUntil?: string; schemaHash: string }): Promise<void> }) {
  const [roleId, setRoleId] = useState(""); const [reason, setReason] = useState(""); const [validUntil, setValidUntil] = useState(""); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) { setRoleId(roles[0]?.roleId ?? ""); setReason(""); setValidUntil(""); setError(""); } }, [open, roles]);
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!roleId || !schemaHash || !plain(reason, 3, 512)) { setError(i18n.text("invalidServiceRoleForm")); return; } setSaving(true); try { await onSave({ roleId, reason: reason.trim(), schemaHash, ...(validUntil ? { validUntil: new Date(validUntil).toISOString() } : {}) }); } catch (cause) { setError(serviceFailure(asFailure(cause), i18n)); } finally { setSaving(false); } };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent title={i18n.text("assignRoleTitle")} description={i18n.text("assignRoleDescription")} closeLabel={i18n.text("close")}><form className="pi-form" onSubmit={(event) => void submit(event)}><Field label={i18n.text("role")} htmlFor="service-role"><Select id="service-role" value={roleId} onChange={(event) => setRoleId(event.target.value)}>{roles.map((role) => <option key={role.roleId} value={role.roleId}>{role.label} ({role.key})</option>)}</Select></Field><Field label={i18n.text("roleValidUntil")} help={i18n.text("roleValidUntilHelp")} htmlFor="service-role-until"><Input id="service-role-until" type="datetime-local" value={validUntil} onChange={(event) => setValidUntil(event.target.value)} /></Field><Field label={i18n.text("businessReason")} htmlFor="service-role-reason"><Input id="service-role-reason" value={reason} maxLength={512} onChange={(event) => setReason(event.target.value)} /></Field>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving || roles.length === 0}>{i18n.text("assignRole")}</Button></div></form></DialogContent></Dialog>;
}

function SecretDialog({ value, open, onClose, i18n }: { value?: ServiceCredentialSecret; open: boolean; onClose(): void; i18n: Translator }) { const [copied, setCopied] = useState(false); useEffect(() => { if (!open) setCopied(false); }, [open]); return <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}><DialogContent title={i18n.text("credentialSecretTitle")} description={i18n.text("credentialSecretDescription")} closeLabel={i18n.text("close")}><div className="pi-secret-surface"><code>{value?.token}</code><Button onClick={() => { if (value) void navigator.clipboard.writeText(value.token).then(() => setCopied(true)); }}><Copy size={16} />{copied ? i18n.text("copied") : i18n.text("copyCredential")}</Button></div><p className="pi-warning"><AlertTriangle size={16} />{i18n.text("credentialSecretLostWarning")}</p><div className="pi-dialog-actions"><Button variant="primary" onClick={onClose}>{i18n.text("credentialSavedClose")}</Button></div></DialogContent></Dialog>; }

function RoleRevokeDialog({ value, open, onCancel, onConfirm, i18n }: { value?: ServiceRoleAssignment; open: boolean; onCancel(): void; onConfirm(reason: string): Promise<void>; i18n: Translator }) { const [reason, setReason] = useState(""); const [error, setError] = useState(""); useEffect(() => { if (open) { setReason(""); setError(""); } }, [open]); return <AlertDialog open={open}><AlertDialogContent title={i18n.text("revokeRoleTitle")} description={i18n.text("revokeRoleDescription", { role: value?.roleId ?? "" })}><Field label={i18n.text("businessReason")} htmlFor="role-revoke-reason"><Input id="role-revoke-reason" value={reason} maxLength={512} onChange={(event) => setReason(event.target.value)} /></Field>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><AlertDialogCancel asChild><Button onClick={onCancel}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" onClick={(event) => { event.preventDefault(); if (!plain(reason, 3, 512)) { setError(i18n.text("invalidServiceRoleForm")); return; } void onConfirm(reason).catch((cause) => setError(serviceFailure(asFailure(cause), i18n))); }}>{i18n.text("revokeRole")}</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog>; }

function ConfirmDialog({ open, title, description, detail, action, danger, onCancel, onConfirm, i18n }: { open: boolean; title: string; description: string; detail?: string; action: string; danger?: boolean; onCancel(): void; onConfirm(): void; i18n: Translator }) { return <AlertDialog open={open}><AlertDialogContent title={title} description={description}>{detail ? <p className="pi-impact-summary">{detail}</p> : null}<div className="pi-dialog-actions"><AlertDialogCancel asChild><Button onClick={onCancel}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{action}</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog>; }
function CredentialRow({ value, i18n, onRotate, onRevoke }: { value: ServiceCredential; i18n: Translator; onRotate?: () => void; onRevoke?: () => void }) { const expired = value.expiresAtMillis <= Date.now(); return <article className="pi-credential-row"><div><strong>{value.label}</strong><small>{value.credentialId}</small></div><div className="pi-credential-scope"><span>{value.audiences.join(", ")}</span><small>{value.grants.map((grant) => `${grant.resource}.${grant.action}`).join(", ")}</small></div><Badge tone={value.status === "revoked" ? "danger" : expired ? "warning" : "success"}>{i18n.text(value.status === "revoked" ? "revoked" : expired ? "expired" : "active")}</Badge><div><Button variant="ghost" disabled={!onRotate} onClick={onRotate}>{i18n.text("rotateCredential")}</Button><Button variant="ghost" disabled={!onRevoke} onClick={onRevoke}>{i18n.text("revokeCredential")}</Button></div></article>; }
function AccountStatus({ status, i18n }: { status: ServiceAccountStatus; i18n: Translator }) { return <Badge tone={status === "active" ? "success" : "danger"}>{i18n.text(status === "active" ? "active" : "memberDisabledStatus")}</Badge>; }
function Detail({ label, value }: { label: string; value: string }) { return <div className="pi-detail-item"><span>{label}</span><strong>{value}</strong></div>; }
function PageState({ title, body, danger }: { title: string; body?: string; danger?: boolean }) { return <div className={`pi-state ${danger ? "pi-state--error" : ""}`}><h3>{title}</h3>{body ? <p>{body}</p> : null}</div>; }
function asFailure(error: unknown): ApiFailure { return error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"); }
function serviceFailure(error: ApiFailure | undefined, i18n: Translator): string { if (!error) return i18n.text("genericServiceAccountError"); if (error.status === 401) return i18n.text("memberSessionExpired"); if (error.status === 403) return i18n.text("serviceAccountsForbidden"); if (error.status === 404) return i18n.text("serviceAccountNotFound"); if (error.status === 409 || error.status === 412) return i18n.text("serviceAccountConflict"); return i18n.text("genericServiceAccountError"); }
function yesNo(value: boolean, i18n: Translator): string { return i18n.text(value ? "yes" : "no"); }
function localDateTimeValue(value: Date): string { const shifted = new Date(value.getTime() - value.getTimezoneOffset() * 60_000); return shifted.toISOString().slice(0, 16); }
function plain(value: string, minimum: number, maximum: number): boolean { const trimmed = value.trim(); return trimmed.length >= minimum && trimmed.length <= maximum && !/[\u0000\r\n<>]/.test(trimmed); }
