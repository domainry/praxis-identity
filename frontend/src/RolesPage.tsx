import { PageIntro } from "./components/PageIntro";
import { RolePermissionTree } from "./components/RolePermissionTree";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, Eye, Pencil, Plus, RefreshCw, Search, X, ShieldCheck, Trash2 } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, Badge, Button, Checkbox, DEFAULT_PAGE_SIZE, Dialog, DialogContent, Field, Input, PaginationBar, RowActions, Select, SelectOption, Textarea, type PageSizeOption, type RowAction } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  roleClient,
  roleAssignmentModes,
  roleAudiences,
  rolePermissions,
  roleRiskLevels,
  type PermissionCatalogItem,
  type RoleCreateInput,
  type RoleDataScope,
  type RoleDetail,
  type RoleFieldGrant,
  type RolePublicationPreview,
  type RolePage,
  type RolePermissionGrant,
  type RoleProjectClient,
  type RoleSummary,
} from "./project-client";

type LoadState = "loading" | "ready" | "error" | "denied";

export function RolesPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => roleClient(host), [host]);
  const mayRead = host.hasCapability(rolePermissions.search);
  const mayDetail = host.hasCapability(rolePermissions.detail);
  const mayCreate = host.hasCapability(rolePermissions.create);
  const mayUpdate = host.hasCapability(rolePermissions.update);
  const mayRemove = host.hasCapability(rolePermissions.remove);
  const mayPolicy = host.hasCapability(rolePermissions.catalog) && host.hasCapability(rolePermissions.listPermissions) && host.hasCapability(rolePermissions.listFields);
  const [state, setState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [actionFailure, setActionFailure] = useState<ApiFailure>();
  const [page, setPage] = useState<RolePage>({ items: [], total: 0, hasNext: false });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState<"all" | "global" | "tenant">("all");
  const [cursor, setCursor] = useState<string>();
  const [history, setHistory] = useState<Array<string | undefined>>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<RoleDetail>();
  const [detailLoading, setDetailLoading] = useState(false);
  const [editing, setEditing] = useState<RoleDetail | null>();
  const [policy, setPolicy] = useState<RoleDetail>();
  const [danger, setDanger] = useState<{ detail: RoleDetail; impact: RolePublicationPreview["impact"]; preview: RolePublicationPreview["preview"]; reason: string }>();
  const [notice, setNotice] = useState<string>();
  const sequence = useRef(0);

  useEffect(() => {
    const current = ++sequence.current;
    const controller = new AbortController();
    if (!mayRead) {
      setState("denied");
      setPage({ items: [], total: 0, hasNext: false });
      return () => controller.abort();
    }
    setState("loading");
    setFailure(undefined);
    void client.list({ after: cursor, limit: pageSize, search }, controller.signal).then((value) => {
      if (!controller.signal.aborted && current === sequence.current) {
        setPage(value);
        setState("ready");
      }
    }).catch((error: unknown) => {
      if (controller.signal.aborted || current !== sequence.current) return;
      const next = asFailure(error);
      setFailure(next);
      setState(next.status === 403 ? "denied" : "error");
    });
    return () => controller.abort();
  }, [client, cursor, mayRead, pageSize, revision, search]);

  const visible = useMemo(() => scope === "all" ? page.items : page.items.filter((role) => role.scopeType === scope), [page.items, scope]);
  const openDetail = async (role: RoleSummary) => {
    if (!mayDetail) return;
    setDetailLoading(true);
    setActionFailure(undefined);
    if (selected?.role.roleId === role.roleId) { setSelected(undefined); return; } try { setSelected(await client.detail(role.roleId)); } catch (error) { setActionFailure(asFailure(error)); } finally { setDetailLoading(false); }
  };
  const openRoleAction = async (role: RoleSummary, target: "edit" | "policy" | "remove") => {
    if (!mayDetail) return;
    setDetailLoading(true);
    setActionFailure(undefined);
    try {
      const detail = await client.detail(role.roleId);
      if (target === "edit") setEditing(detail);
      else if (target === "policy") setPolicy(detail);
      else await prepareDanger(detail);
    } catch (error) { setActionFailure(asFailure(error)); } finally { setDetailLoading(false); }
  };
  const columns = useMemo<ColumnDef<RoleSummary>[]>(() => [
    { id: "role", header: i18n.text("role"), cell: ({ row }) => <span className="pi-role-name"><i aria-hidden="true"><ShieldCheck size={15} /></i><span><strong>{row.original.label}</strong><small>{row.original.description || row.original.key}</small></span></span> },
    { accessorKey: "key", header: i18n.text("roleKey"), cell: ({ getValue }) => <code>{String(getValue())}</code> },
    { id: "scope", header: i18n.text("roleScope"), cell: ({ row }) => i18n.text(row.original.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal") },
    { id: "audience", header: i18n.text("roleAudience"), cell: ({ row }) => i18n.text(roleAudienceKey(row.original.audience)) },
    { id: "risk", header: i18n.text("roleRisk"), cell: ({ row }) => <Badge tone={row.original.riskLevel === "privileged" ? "danger" : row.original.riskLevel === "elevated" ? "warning" : "neutral"}>{i18n.text(roleRiskKey(row.original.riskLevel))}</Badge> },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <Badge tone={row.original.status === "active" ? "success" : "neutral"}>{i18n.text(row.original.status === "active" ? "active" : "roleDisabled")}</Badge> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const role = row.original;
        const mutable = role.scopeType === "tenant";
        const actions: RowAction[] = [];
        if (mayDetail && mayPolicy) {
          actions.push({
            key: "policy",
            label: i18n.text("manageRolePolicy"),
            ariaLabel: `${i18n.text("manageRolePolicy")}: ${role.label}`,
            disabled: detailLoading,
            onSelect: () => void openRoleAction(role, "policy"),
          });
        }
        if (mayDetail && mutable && mayUpdate) {
          actions.push({
            key: "edit",
            label: i18n.text("rowActionEdit"),
            ariaLabel: `${i18n.text("editRole")}: ${role.label}`,
            disabled: detailLoading,
            onSelect: () => void openRoleAction(role, "edit"),
          });
        }
        if (mayDetail && mutable && mayRemove && role.status === "active") {
          actions.push({
            key: "remove",
            label: i18n.text("rowActionDisable"),
            ariaLabel: `${i18n.text("disableRole")}: ${role.label}`,
            danger: true,
            disabled: detailLoading,
            onSelect: () => void openRoleAction(role, "remove"),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [detailLoading, i18n, mayDetail, mayPolicy, mayRemove, mayUpdate]);
  const table = useReactTable({ data: visible, columns, getCoreRowModel: getCoreRowModel() });

  const reset = () => { setCursor(undefined); setHistory([]); setRevision((value) => value + 1); };
  const applySearch = (event: FormEvent) => { event.preventDefault(); setSearch(searchInput.trim()); setCursor(undefined); setHistory([]); };
  const saveRole = async (input: RoleCreateInput) => {
    try {
      if (editing) await client.update(editing.role.roleId, input, editing.schemaHash);
      else await client.create(input);
      setEditing(undefined);
      setSelected(undefined);
      setNotice(i18n.text("roleSaved"));
      reset();
    } catch (error) { throw error; }
  };
  const prepareDanger = async (detail: RoleDetail) => {
    try {
      const { schemaHash } = await client.grants(detail.role.roleId);
      const preview = await client.impact(detail.role.roleId, schemaHash, { operation: "disable" });
      setDanger({ detail, ...preview, reason: "" });
      setSelected(undefined);
    } catch (error) { setActionFailure(asFailure(error)); }
  };
  const removeRole = async () => {
    if (!danger || !validReason(danger.reason)) return;
    try {
      await client.remove(danger.detail.role.roleId, danger.reason, danger.preview);
      setDanger(undefined);
      setSelected(undefined);
      setNotice(i18n.text("roleDisabledNotice"));
      reset();
    } catch (error) { setActionFailure(asFailure(error)); setDanger(undefined); }
  };

  return <main className="pi-page" lang={i18n.locale}>
    <header className="pi-page-header"><PageIntro title={i18n.text("rolesTitle")} description={i18n.text("rolesDescription")}
          help={i18n.text("roleAuthorityTitle")} scope={i18n.text("leastPrivilege")}>
          <p>{i18n.text("roleAuthorityBody")}</p>
        </PageIntro><Button variant="primary" disabled={!mayCreate} onClick={() => setEditing(null)} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined}><Plus size={17} />{i18n.text("createRole")}</Button></header>
    {notice ? <div className="pi-notice pi-notice--success" role="status"><ShieldCheck size={18} /><span>{notice}</span><Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
    {actionFailure ? <div className="pi-inline-error pi-page-error" role="alert"><AlertTriangle size={17} />{roleFailure(actionFailure, i18n)}</div> : null}
    <section className="pi-workspace">
      <div className="pi-toolbar"><form className="pi-search" role="search" onSubmit={applySearch}>
            <Input unstyled value={searchInput} maxLength={256} onChange={(event) => setSearchInput(event.target.value)}
              placeholder={i18n.text("roleSearchPlaceholder")} aria-label={i18n.text("roleSearchLabel")} />
            {searchInput || search ? <Button unstyled type="button" aria-label={i18n.text("clearSearch")} onClick={() => {
              setSearchInput("");
              setSearch("");
              setCursor(undefined);
              setHistory([]);
            }}><X size={15} aria-hidden="true" /></Button> : null}
            <Button unstyled type="submit" aria-label={i18n.text("submitSearch")}><Search size={16} aria-hidden="true" /></Button>
          </form><label className="pi-filter"><span>{i18n.text("roleScope")}</span><Select value={scope} onChange={(event) => setScope(event.target.value as typeof scope)}><SelectOption value="all">{i18n.text("allRoleScopes")}</SelectOption><SelectOption value="tenant">{i18n.text("roleScopeTenant")}</SelectOption><SelectOption value="global">{i18n.text("roleScopeGlobal")}</SelectOption></Select></label><span className="pi-current-page">{i18n.text("roleCount", { visible: visible.length, total: page.total })}</span><Button variant="ghost" onClick={() => setRevision((value) => value + 1)} disabled={state === "loading"}><RefreshCw size={16} />{i18n.text("refresh")}</Button></div>
      <div className="pi-table-region" aria-busy={state === "loading"}>{state === "loading" ? <RoleState title={i18n.text("rolesLoading")} /> : state === "denied" ? <RoleState kind="error" title={i18n.text("rolesForbidden")} /> : state === "error" ? <RoleState kind="error" title={failure ? roleFailure(failure, i18n) : i18n.text("genericRoleError")} action={<Button onClick={() => setRevision((value) => value + 1)}>{i18n.text("retry")}</Button>} /> : visible.length === 0 ? <RoleState title={search || scope !== "all" ? i18n.text("roleNoMatchesTitle") : i18n.text("roleEmptyTitle")} body={search || scope !== "all" ? i18n.text("roleNoMatchesBody") : i18n.text("roleEmptyBody")} /> : <><table className="pi-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.id} tabIndex={mayDetail ? 0 : -1} onClick={() => void openDetail(row.original)} onKeyDown={(event) => { if (event.key === "Enter") void openDetail(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-mobile-list">{visible.map((role) => <Button unstyled className="pi-mobile-card" key={role.roleId} disabled={!mayDetail} onClick={() => void openDetail(role)}><span><strong>{role.label}</strong><Badge tone={role.riskLevel === "privileged" ? "danger" : role.riskLevel === "elevated" ? "warning" : "neutral"}>{i18n.text(roleRiskKey(role.riskLevel))}</Badge></span><code>{role.key}</code><small>{i18n.text(role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal")} · {i18n.text(roleAudienceKey(role.audience))}</small></Button>)}</div></>}</div>
      {state === "ready" ? (
        <PaginationBar
          page={history.length + 1}
          pageSize={pageSize}
          itemCount={visible.length}
          total={page.total}
          hasPrevious={history.length > 0}
          hasNext={Boolean(page.hasNext && page.nextCursor)}
          i18n={i18n}
          onPrevious={() => {
            const copy = [...history];
            setCursor(copy.pop());
            setHistory(copy);
          }}
          onNext={() => {
            setHistory((value) => [...value, cursor]);
            setCursor(page.nextCursor);
          }}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCursor(undefined);
            setHistory([]);
          }}
        />
      ) : null}
    </section>

    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(undefined); }}>{selected ? <DialogContent kind="drawer" title={selected.role.label} description={selected.role.description || selected.role.key} closeLabel={i18n.text("close")}><RoleDrawer detail={selected} i18n={i18n} mutable={selected.role.scopeType === "tenant"} mayUpdate={mayUpdate} mayRemove={mayRemove} mayPolicy={mayPolicy} onEdit={() => { setEditing(selected); setSelected(undefined); }} onPolicy={() => { setPolicy(selected); setSelected(undefined); }} onRemove={() => void prepareDanger(selected)} /></DialogContent> : null}</Dialog>
    {detailLoading ? <div className="pi-busy-toast" role="status">{i18n.text("roleDetailsLoading")}</div> : null}
    <Dialog open={editing !== undefined} onOpenChange={(open) => { if (!open) setEditing(undefined); }}>{editing !== undefined ? <DialogContent title={editing ? i18n.text("editRole") : i18n.text("createRole")} description={i18n.text("roleEditorDescription")} closeLabel={i18n.text("close")}><RoleEditor detail={editing} i18n={i18n} onCancel={() => setEditing(undefined)} onSave={saveRole} /></DialogContent> : null}</Dialog>
    <Dialog open={Boolean(policy)} onOpenChange={(open) => { if (!open) setPolicy(undefined); }}>{policy ? <DialogContent kind="wide" editor="edit" title={`${policy.role.label} · ${i18n.text("roleCapabilities")}`} description={i18n.text("rolePolicyDescription")} closeLabel={i18n.text("close")}><RolePolicy detail={policy} client={client} host={host} i18n={i18n} mutable={policy.role.scopeType === "tenant"} onClose={() => setPolicy(undefined)} onPublished={() => { setPolicy(undefined); setSelected(undefined); setNotice(i18n.text("rolePolicySaved")); reset(); }} /></DialogContent> : null}</Dialog>
    <AlertDialog open={Boolean(danger)} onOpenChange={(open) => { if (!open) setDanger(undefined); }}>{danger ? <AlertDialogContent title={i18n.text("disableRoleTitle")} description={i18n.text("disableRoleDescription")}><div className="pi-role-impact"><strong>{danger.detail.role.label}</strong><span>{i18n.text("roleImpactUsers", { count: danger.impact.affectedUserCount })}</span><span>{i18n.text("roleImpactRisk", { count: danger.impact.highRiskCapabilities.length })}</span></div><Field label={i18n.text("businessReason")} htmlFor="role-disable-reason"><Input id="role-disable-reason" maxLength={512} value={danger.reason} onChange={(event) => setDanger({ ...danger, reason: event.target.value })} /></Field><div className="pi-dialog-actions"><AlertDialogCancel asChild><Button>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" disabled={!validReason(danger.reason)} onClick={() => void removeRole()}><Trash2 size={16} />{i18n.text("disableRole")}</Button></AlertDialogAction></div></AlertDialogContent> : null}</AlertDialog>
  </main>;
}

function RoleDrawer({ detail, i18n, mutable, mayUpdate, mayRemove, mayPolicy, onEdit, onPolicy, onRemove }: { detail: RoleDetail; i18n: Translator; mutable: boolean; mayUpdate: boolean; mayRemove: boolean; mayPolicy: boolean; onEdit(): void; onPolicy(): void; onRemove(): void }) {
  return <><div className="pi-drawer-body pi-drawer-body--flush"><div className="pi-role-facts"><Fact label={i18n.text("roleKey")} value={detail.role.key} code /><Fact label={i18n.text("roleSource")} value={detail.role.sourceOwner} code /><Fact label={i18n.text("roleScope")} value={i18n.text(detail.role.scopeType === "tenant" ? "roleScopeTenant" : "roleScopeGlobal")} /><Fact label={i18n.text("roleAssignmentMode")} value={i18n.text(roleAssignmentKey(detail.role.assignmentMode))} /><Fact label={i18n.text("roleMembers")} value={String(detail.memberCount)} /><Fact label={i18n.text("roleCapabilities")} value={String(detail.definition.permissions.length)} /></div><div className="pi-role-policy-summary"><span>{i18n.text("roleFieldRules", { count: detail.definition.fieldPermissions.length })}</span><span>{i18n.text("roleGovernanceLinks", { sets: detail.permissionSetCount + detail.permissionSetGroupCount, guardrails: detail.guardrailCount, menus: detail.menuCount })}</span>{!mutable ? <p>{i18n.text("globalRoleReadOnly")}</p> : null}</div></div><div className="pi-drawer-actions"><Button disabled={!mayPolicy} onClick={onPolicy}><Eye size={16} />{i18n.text("manageRolePolicy")}</Button><Button disabled={!mutable || !mayUpdate} onClick={onEdit}><Pencil size={16} />{i18n.text("editRole")}</Button><Button variant="danger" disabled={!mutable || !mayRemove || detail.role.status !== "active"} onClick={onRemove}><Trash2 size={16} />{i18n.text("disableRole")}</Button></div></>;
}

function RoleEditor({ detail, i18n, onCancel, onSave }: { detail: RoleDetail | null; i18n: Translator; onCancel(): void; onSave(input: RoleCreateInput): Promise<void> }) {
  const [value, setValue] = useState<RoleCreateInput>({ key: detail?.definition.key ?? "", name: detail?.definition.name ?? "", description: detail?.definition.description ?? "", audience: detail?.definition.audience ?? "user", assignmentMode: detail?.definition.assignmentMode ?? "manual", riskLevel: detail?.definition.riskLevel ?? "normal", businessReason: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<{ key?: string; name?: string; businessReason?: string }>({});
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: { key?: string; name?: string; businessReason?: string } = {};
    if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,116}$/.test(value.key)) next.key = i18n.text("invalidRoleKey");
    if (!value.name.trim() || /[<>\r\n]/.test(value.name)) next.name = i18n.text("roleNameRequired");
    if (!validReason(value.businessReason)) next.businessReason = i18n.text("roleReasonInvalid");
    setFieldErrors(next);
    if (Object.keys(next).length > 0) { setError(i18n.text("invalidRoleForm")); return; }
    setSaving(true); setError(undefined);
    try { await onSave(value); }
    catch (caught) {
      const failure = asFailure(caught);
      // A create-time conflict means the tenant already has a role with this key.
      if (!detail && (failure.status === 409 || /exists|duplicate/.test(failure.code))) { setFieldErrors({ key: i18n.text("roleKeyExists") }); setError(i18n.text("roleKeyExists")); }
      else if (failure.code === "invalid_role_query") setError(i18n.text("roleSearchInvalid"));
      else setError(roleFailure(failure, i18n));
    } finally { setSaving(false); }
  };
  return <form className="pi-form" onSubmit={submit}><div className="pi-role-editor-grid"><Field label={i18n.text("roleKey")} help={i18n.text("roleKeyHelp")} error={fieldErrors.key} htmlFor="role-key"><Input id="role-key" className="pi-code-input" disabled={Boolean(detail)} maxLength={117} value={value.key} onChange={(event) => setValue({ ...value, key: event.target.value })} /></Field><Field label={i18n.text("roleName")} error={fieldErrors.name} htmlFor="role-name"><Input id="role-name" maxLength={256} value={value.name} onChange={(event) => setValue({ ...value, name: event.target.value })} /></Field><Field label={i18n.text("roleDescription")} htmlFor="role-description"><Textarea id="role-description" maxLength={2048} value={value.description} onChange={(event) => setValue({ ...value, description: event.target.value })} /></Field>{!detail ? <><Field label={i18n.text("roleAudience")} htmlFor="role-audience"><Select id="role-audience" value={value.audience} onChange={(event) => setValue({ ...value, audience: event.target.value as RoleCreateInput["audience"] })}>{roleAudiences.map((item) => <SelectOption key={item} value={item}>{i18n.text(roleAudienceKey(item))}</SelectOption>)}</Select></Field><Field label={i18n.text("roleAssignmentMode")} htmlFor="role-assignment"><Select id="role-assignment" value={value.assignmentMode} onChange={(event) => setValue({ ...value, assignmentMode: event.target.value as RoleCreateInput["assignmentMode"] })}>{roleAssignmentModes.map((item) => <SelectOption key={item} value={item}>{i18n.text(roleAssignmentKey(item))}</SelectOption>)}</Select></Field><Field label={i18n.text("roleRisk")} htmlFor="role-risk"><Select id="role-risk" value={value.riskLevel} onChange={(event) => setValue({ ...value, riskLevel: event.target.value as RoleCreateInput["riskLevel"] })}>{roleRiskLevels.map((item) => <SelectOption key={item} value={item}>{i18n.text(roleRiskKey(item))}</SelectOption>)}</Select></Field></> : null}<Field label={i18n.text("businessReason")} error={fieldErrors.businessReason} htmlFor="role-reason"><Input id="role-reason" maxLength={512} value={value.businessReason} onChange={(event) => setValue({ ...value, businessReason: event.target.value })} /></Field></div>{error ? <div className="pi-inline-error" role="alert"><AlertTriangle size={16} />{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={onCancel}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving}>{saving ? i18n.text("savingRole") : i18n.text("saveRole")}</Button></div></form>;
}

function RolePolicy({ detail, client, host, i18n, mutable, onClose, onPublished }: { detail: RoleDetail; client: RoleProjectClient; host: PraxisIdentityHost; i18n: Translator; mutable: boolean; onClose(): void; onPublished(): void }) {
  const [catalog, setCatalog] = useState<PermissionCatalogItem[]>([]);
  const [grants, setGrants] = useState<RolePermissionGrant[]>([]);
  const [fields, setFields] = useState<RoleFieldGrant[]>([]);
  const [baselineGrants, setBaselineGrants] = useState<string>();
  const [baselineFields, setBaselineFields] = useState<string>();
  const [schemaHash, setSchemaHash] = useState(detail.schemaHash);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [reason, setReason] = useState("");
  const [verifiedPreview, setVerifiedPreview] = useState<RolePublicationPreview>();
  const [impactSnapshot, setImpactSnapshot] = useState<string>();
  const [fieldEditor, setFieldEditor] = useState<{ index?: number; value: RoleFieldGrant }>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const mayPublishGrants = mutable && host.hasCapability(rolePermissions.publishPermissions);
  const mayPublishFields = mutable && host.hasCapability(rolePermissions.publishFields);
  const mayImpact = host.hasCapability(rolePermissions.impact);
  useEffect(() => { const controller = new AbortController(); void Promise.all([client.catalog(i18n.locale, controller.signal), client.grants(detail.role.roleId, controller.signal), client.fields(detail.role.roleId, controller.signal)]).then(([nextCatalog, nextGrants, nextFields]) => { if (nextGrants.schemaHash !== nextFields.schemaHash) throw new ApiFailure(409, "role_policy_snapshot_conflict"); setCatalog(nextCatalog); setGrants(nextGrants.items); setFields(nextFields.items); setBaselineGrants(roleGrantSnapshot(nextGrants.items)); setBaselineFields(roleFieldSnapshot(nextFields.items)); setSchemaHash(nextGrants.schemaHash); }).catch((error) => { if (!controller.signal.aborted) setFailure(asFailure(error)); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort(); }, [client, detail.role.roleId, i18n.locale]);
  const selected = useMemo(() => new Map(grants.map((item) => [item.permissionKey, item.dataScope])), [grants]);
  const visible = useMemo(() => { const normalized = query.trim().toLocaleLowerCase(); return catalog.filter((item) => !normalized || `${item.label} ${item.description} ${item.key} ${item.moduleKey}`.toLocaleLowerCase().includes(normalized)); }, [catalog, query]);
  const grantSnapshot = useMemo(() => roleGrantSnapshot(grants), [grants]);
  const fieldSnapshot = useMemo(() => roleFieldSnapshot(fields), [fields]);
  const draftSnapshot = useMemo(() => JSON.stringify({ grants: grantSnapshot, fields: fieldSnapshot }), [fieldSnapshot, grantSnapshot]);
  const grantsChanged = baselineGrants !== undefined && baselineGrants !== grantSnapshot;
  const fieldsChanged = baselineFields !== undefined && baselineFields !== fieldSnapshot;
  const mixedChanges = grantsChanged && fieldsChanged;
  const impact = verifiedPreview?.impact;
  const impactCurrent = verifiedPreview !== undefined && verifiedPreview.preview.expires_at_ms > Date.now() && impactSnapshot === draftSnapshot;
  const invalidateImpact = () => { setVerifiedPreview(undefined); setImpactSnapshot(undefined); };
  const preview = async () => {
    if (!grantsChanged && !fieldsChanged || mixedChanges || busy) return;
    const snapshot = draftSnapshot;
    setBusy(true);
    setFailure(undefined);
    try {
      const next = await client.impact(detail.role.roleId, schemaHash, grantsChanged
        ? { operation: "permissions", permissions: grants }
        : { operation: "field_permissions", fieldPermissions: fields });
      setVerifiedPreview(next);
      setImpactSnapshot(snapshot);
    } catch (error) {
      invalidateImpact();
      setFailure(asFailure(error));
    } finally { setBusy(false); }
  };
  const publish = async (operation: "permissions" | "field_permissions") => {
    if (!verifiedPreview || !impactCurrent || !validReason(reason) || busy) return;
    setBusy(true);
    setFailure(undefined);
    try {
      const receipt = verifiedPreview.preview;
      const updated = operation === "permissions"
        ? await client.publishGrants(detail.role.roleId, grants, reason, receipt)
        : await client.publishFields(detail.role.roleId, fields, reason, receipt);
      setSchemaHash(updated);
      onPublished();
    } catch (error) {
      const failure = asFailure(error);
      if (failure.status === 409 || failure.status === 412) invalidateImpact();
      setFailure(failure);
    } finally { setBusy(false); }
  };
  const updateGrant = (key: string, checked: boolean, scope: RoleDataScope = "all") => { if (fieldsChanged) return; invalidateImpact(); setGrants((current) => checked ? [...current.filter((item) => item.permissionKey !== key), { permissionKey: key, dataScope: scope }].sort((left, right) => left.permissionKey.localeCompare(right.permissionKey)) : current.filter((item) => item.permissionKey !== key)); };
  const updateGrantsMany = (keys: string[], checked: boolean) => {
    if (fieldsChanged || keys.length === 0) return;
    const keySet = new Set(keys);
    invalidateImpact();
    setGrants((current) => {
      if (!checked) {
        return current.filter((item) => !keySet.has(item.permissionKey));
      }
      const existing = new Map(current.map((item) => [item.permissionKey, item]));
      for (const key of keys) {
        if (!existing.has(key)) {
          existing.set(key, { permissionKey: key, dataScope: "all" });
        }
      }
      return [...existing.values()].sort((left, right) => left.permissionKey.localeCompare(right.permissionKey));
    });
  };
  const saveField = (value: RoleFieldGrant) => { if (grantsChanged) return; setFields((current) => { const next = [...current]; if (fieldEditor?.index === undefined) next.push(value); else next[fieldEditor.index] = value; return next.sort((left, right) => `${left.resource}.${left.field}`.localeCompare(`${right.resource}.${right.field}`)); }); setFieldEditor(undefined); invalidateImpact(); };
  return (
    <div className="pi-role-policy">
      <div className="pi-role-policy-scroll">
        {!mutable ? <div className="pi-role-readonly"><ShieldCheck size={16} />{i18n.text("globalRoleReadOnly")}</div> : null}
        <div className="pi-role-policy-meta"><span>Schema Hash</span><code title={schemaHash}>{schemaHash.slice(0, 16)}…</code></div>
        {loading ? <RoleState title={i18n.text("rolePolicyLoading")} /> : <>
          <form className="pi-search pi-role-search" onSubmit={(event) => event.preventDefault()}>
            <Search size={16} />
            <Input unstyled value={query} onChange={(event) => setQuery(event.target.value)} placeholder={i18n.text("capabilitySearchPlaceholder")} />
            {query ? <Button unstyled type="button" aria-label={i18n.text("clearSearch")} onClick={() => setQuery("")}><X size={15} aria-hidden="true" /></Button> : null}
          </form>
          <section className="pi-policy-section">
            <header>
              <div className="praxis-title"><h3>{i18n.text("functionalPermissions")}</h3><praxis-tip label={i18n.text("functionalPermissions")} text={i18n.text("functionalPermissionsHelp")} /></div>
              <span>{i18n.text("selectedCapabilities", { count: grants.length })}</span>
            </header>
            <RolePermissionTree
              catalog={catalog}
              selected={selected}
              query={query}
              disabled={!mayPublishGrants || fieldsChanged}
              i18n={i18n}
              onToggleOne={(key, checked) => updateGrant(key, checked)}
              onToggleMany={updateGrantsMany}
              onChangeScope={(key, scope) => updateGrant(key, true, scope)}
            />
          </section>
          <section className="pi-policy-section">
            <header>
              <div className="praxis-title"><h3>{i18n.text("fieldPermissions")}</h3><praxis-tip label={i18n.text("fieldPermissions")} text={i18n.text("fieldPermissionsHelp")} /></div>
              <Button disabled={!mayPublishFields || grantsChanged} onClick={() => setFieldEditor({ value: { resource: "", field: "", visible: true, editable: false, masked: false } })}><Plus size={15} />{i18n.text("addFieldRule")}</Button>
            </header>
            <div className="pi-field-rule-list">
              {fields.length ? fields.map((item, index) => <div key={`${item.resource}.${item.field}`}><code>{item.resource}.{item.field}</code><span>{item.visible ? i18n.text("fieldVisible") : i18n.text("fieldHidden")} · {item.editable ? i18n.text("fieldEditable") : i18n.text("fieldReadOnly")}{item.masked ? ` · ${i18n.text("fieldMasked")}` : ""}</span><Button variant="ghost" disabled={!mayPublishFields || grantsChanged} onClick={() => setFieldEditor({ index, value: item })}><Pencil size={14} /></Button><Button variant="ghost" disabled={!mayPublishFields || grantsChanged} onClick={() => { setFields((current) => current.filter((_, itemIndex) => itemIndex !== index)); invalidateImpact(); }}><Trash2 size={14} /></Button></div>) : <p>{i18n.text("noFieldRules")}</p>}
            </div>
          </section>
        </>}
        {mayImpact ? (
          <section className="pi-role-impact-preview">
            <header>
              <div className="praxis-title"><strong>{i18n.text("changeImpact")}</strong><praxis-tip label={i18n.text("changeImpact")} text={i18n.text("changeImpactHelp")} /></div>
              <Button disabled={loading || busy || (!grantsChanged && !fieldsChanged) || mixedChanges} onClick={() => void preview()}><ShieldCheck size={16} />{i18n.text(impactCurrent ? "refreshImpact" : "previewImpact")}</Button>
            </header>
            {impactCurrent && impact ? <>
              <div className="pi-impact-grid">
                <Fact label={i18n.text("affectedUsers")} value={String(impact.affectedUserCount)} />
                <Fact label={i18n.text("addedPermissions")} value={String(impact.addedPermissions.length)} />
                <Fact label={i18n.text("removedPermissions")} value={String(impact.removedPermissions.length)} />
                <Fact label={i18n.text("scopeChanges")} value={String(impact.scopeChanges.length)} />
                <Fact label={i18n.text("highRiskCapabilities")} value={String(impact.highRiskCapabilities.length)} />
              </div>
              {impact.scopeChanges.length ? <div className="pi-field-rule-list">{impact.scopeChanges.map((change) => <div key={change.permissionKey}><code>{change.permissionKey}</code><span>{scopeDescriptorLabel(change.before, i18n)} → {scopeDescriptorLabel(change.after, i18n)}</span></div>)}</div> : null}
            </> : <p className="pi-muted">{mixedChanges ? i18n.text("rolePolicyOneSection") : i18n.text("rolePolicyPreviewRequired")}</p>}
          </section>
        ) : <div className="pi-inline-error" role="alert"><AlertTriangle size={16} />{i18n.text("rolePolicyImpactRequired")}</div>}
        <Field label={i18n.text("businessReason")} htmlFor="policy-reason"><Input id="policy-reason" maxLength={512} value={reason} onChange={(event) => setReason(event.target.value)} /></Field>
        {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle size={16} />{roleFailure(failure, i18n)}</div> : null}
      </div>
      <div className="pi-dialog-actions pi-role-policy-footer">
        <Button onClick={onClose}>{i18n.text("close")}</Button>
        <Button disabled={!mayPublishFields || !fieldsChanged || grantsChanged || !impactCurrent || !validReason(reason) || busy} onClick={() => void publish("field_permissions")}>{i18n.text("publishFieldPermissions")}</Button>
        <Button variant="primary" disabled={!mayPublishGrants || !grantsChanged || fieldsChanged || !impactCurrent || !validReason(reason) || busy} onClick={() => void publish("permissions")}>{i18n.text("publishCapabilities")}</Button>
      </div>
      <Dialog open={Boolean(fieldEditor)} onOpenChange={(open) => { if (!open) setFieldEditor(undefined); }}>{fieldEditor ? <DialogContent title={fieldEditor.index === undefined ? i18n.text("addFieldRule") : i18n.text("editFieldRule")} closeLabel={i18n.text("close")}><FieldEditor initial={fieldEditor.value} existing={fields.filter((_, index) => index !== fieldEditor.index)} i18n={i18n} onCancel={() => setFieldEditor(undefined)} onSave={saveField} /></DialogContent> : null}</Dialog>
    </div>
  );
}
function FieldEditor({ initial, existing, i18n, onCancel, onSave }: { initial: RoleFieldGrant; existing: RoleFieldGrant[]; i18n: Translator; onCancel(): void; onSave(value: RoleFieldGrant): void }) {
  const [value, setValue] = useState(initial);
  const resources = [...new Set(existing.map(item => item.resource))];
  const fields = [...new Set(existing.filter(item => item.resource !== value.resource).map(item => item.field))]
    .filter(field => !existing.some(item => item.resource === value.resource && item.field === field));
  const duplicate = existing.some((item) => item.resource === value.resource.trim() && item.field === value.field.trim());
  const valid = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.resource.trim()) && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.field.trim()) && !duplicate;
  return <div className="pi-form"><Field label={i18n.text("fieldResource")} htmlFor="field-resource"><datalist id="pi-field-resources">{resources.map(resource => <option key={resource} value={resource} />)}</datalist><Input list="pi-field-resources" id="field-resource" className="pi-code-input" maxLength={128} value={value.resource} onChange={(event) => setValue({ ...value, resource: event.target.value })} /></Field><Field label={i18n.text("fieldName")} htmlFor="field-name" error={duplicate ? i18n.text("duplicateFieldRule") : undefined}><datalist id="pi-field-names">{fields.map(field => <option key={field} value={field} />)}</datalist><Input list="pi-field-names" id="field-name" className="pi-code-input" maxLength={128} value={value.field} onChange={(event) => setValue({ ...value, field: event.target.value })} /></Field><div className="pi-field-toggles"><label><Checkbox checked={value.visible} onChange={(event) => setValue({ ...value, visible: event.target.checked, editable: event.target.checked ? value.editable : false })} />{i18n.text("fieldVisible")}</label><label><Checkbox checked={value.editable} onChange={(event) => setValue({ ...value, editable: event.target.checked, visible: event.target.checked ? true : value.visible })} />{i18n.text("fieldEditable")}</label><label><Checkbox checked={value.masked} onChange={(event) => setValue({ ...value, masked: event.target.checked })} />{i18n.text("fieldMasked")}</label></div><div className="pi-dialog-actions"><Button onClick={onCancel}>{i18n.text("cancel")}</Button><Button variant="primary" disabled={!valid} onClick={() => onSave({ ...value, resource: value.resource.trim(), field: value.field.trim() })}>{i18n.text("saveFieldRule")}</Button></div></div>;
}

function Fact({ label, value, code = false }: { label: string; value: string; code?: boolean }) { return <div><span>{label}</span>{code ? <code>{value}</code> : <strong>{value}</strong>}</div>; }
function RoleState({ kind = "empty", title, body, action }: { kind?: "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) { return <div className={`pi-state pi-state--${kind}`} role={kind === "error" ? "alert" : "status"}>{kind === "error" ? <AlertTriangle size={24} /> : <ShieldCheck size={26} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>; }
function asFailure(error: unknown): ApiFailure { return error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"); }
function validReason(value: string): boolean { const text = value.trim(); return text.length >= 3 && text.length <= 512 && !/[<>\r\n]/.test(text); }
function roleFailure(error: ApiFailure, i18n: Translator): string { if (error.code === "invalid_role_query") return i18n.text("roleSearchInvalid"); if (error.status === 401) return i18n.text("roleSessionExpired"); if (error.status === 403) return i18n.text("rolesForbidden"); if (error.status === 404) return i18n.text("roleNotFound"); if (error.code === "role_preview_required") return i18n.text("rolePreviewExpired"); if (error.status === 409 || error.status === 412) return i18n.text("roleConflict"); return i18n.text("genericRoleError"); }
function roleAudienceKey(value: RoleSummary["audience"]): "audienceUser" | "audienceService" | "audienceBusiness" | "audienceAny" { return ({ user: "audienceUser", service: "audienceService", business_profile: "audienceBusiness", any: "audienceAny" } as const)[value]; }
function roleAssignmentKey(value: RoleSummary["assignmentMode"]): "assignmentManual" | "assignmentRequest" | "assignmentSystem" { return ({ manual: "assignmentManual", request_only: "assignmentRequest", system_managed: "assignmentSystem" } as const)[value]; }
function roleRiskKey(value: RoleSummary["riskLevel"]): "riskNormal" | "riskElevated" | "riskPrivileged" { return ({ normal: "riskNormal", elevated: "riskElevated", privileged: "riskPrivileged" } as const)[value]; }
function dataScopeKey(value: RoleDataScope): "scopeAll" | "scopeOwner" | "scopeOrg" | "scopeOrgChild" | "scopeTargetOrg" { return ({ all: "scopeAll", owner: "scopeOwner", org: "scopeOrg", org_child: "scopeOrgChild", target_org: "scopeTargetOrg" } as const)[value]; }
function scopeDescriptorLabel(value: RoleDataScope | "relational_policy" | undefined, i18n: Translator): string { return value === undefined ? i18n.text("scopeNone") : value === "relational_policy" ? i18n.text("scopeRelationalPolicy") : i18n.text(dataScopeKey(value)); }
function roleGrantSnapshot(values: RolePermissionGrant[]): string { return JSON.stringify([...values].sort((left, right) => left.permissionKey.localeCompare(right.permissionKey))); }
function roleFieldSnapshot(values: RoleFieldGrant[]): string { return JSON.stringify([...values].sort((left, right) => `${left.resource}.${left.field}`.localeCompare(`${right.resource}.${right.field}`))); }
