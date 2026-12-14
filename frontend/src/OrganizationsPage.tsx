import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  MoreHorizontal,
  Network,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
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
  SelectOption,
} from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  organizationClient,
  organizationNodeTypes,
  organizationPermissions,
  type OrganizationPage,
  type OrganizationNodeType,
  type OrganizationStatus,
  type OrganizationUnit,
  type OrganizationUnitInput,
} from "./project-client";

type LoadState = "loading" | "ready" | "error" | "denied";

export function OrganizationsPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => organizationClient(host), [host]);
  const mayRead = host.hasCapability(organizationPermissions.read);
  const mayCreate = host.hasCapability(organizationPermissions.create);
  const mayUpdate = host.hasCapability(organizationPermissions.get) && host.hasCapability(organizationPermissions.update);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [items, setItems] = useState<OrganizationUnit[]>([]);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [status, setStatus] = useState<"all" | OrganizationStatus>("all");
  const [afterId, setAfterId] = useState<string>();
  const [backStack, setBackStack] = useState<string[]>([]);
  const [pageTotal, setPageTotal] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [nextId, setNextId] = useState<string>();
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<OrganizationUnit>();
  const [editing, setEditing] = useState<OrganizationUnit | null>();
  const [statusTarget, setStatusTarget] = useState<OrganizationUnit>();
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);
  const primaryAction = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current;
    setLoadState("loading");
    setFailure(undefined);
    if (!mayRead) {
      setItems([]);
      setLoadState("denied");
      return;
    }
    try {
      const value = await client.list({
        ...(afterId ? { afterId } : {}),
        pageSize: 50,
        ...(deferredQuery.trim() ? { search: deferredQuery.trim() } : {}),
        ...(status === "all" ? {} : { status }),
      });
      if (requestSequence.current !== sequence) return;
      setItems(value.items);
      setPageTotal(value.total);
      setHasNextPage(value.hasNext);
      setNextId(value.nextId);
      setLoadState("ready");
      return value.items;
    } catch (error) {
      if (requestSequence.current !== sequence) return;
      const apiFailure = error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
      setFailure(apiFailure);
      setLoadState(apiFailure.status === 403 ? "denied" : "error");
      return undefined;
    }
  }, [afterId, client, deferredQuery, mayRead, revision, status]);

  useEffect(() => {
    void load();
    return () => { requestSequence.current += 1; };
  }, [load]);

  const openDetails = useCallback((item: OrganizationUnit) => setSelected(item), []);
  const columns = useMemo<ColumnDef<OrganizationUnit>[]>(() => [
    {
      accessorKey: "name",
      header: i18n.text("organization"),
      cell: ({ row }) => (
        <span className="pi-organization-name" style={{ paddingInlineStart: `${Math.min(row.original.depth, 8) * 14}px` }}>
          <i aria-hidden="true" />
          <span><strong>{row.original.name}</strong><small>{row.original.organizationUnitId}</small></span>
        </span>
      ),
    },
    { accessorKey: "code", header: i18n.text("organizationCode"), cell: ({ getValue }) => <code className="pi-code">{String(getValue())}</code> },
    { accessorKey: "nodeType", header: i18n.text("organizationType") },
    { accessorKey: "path", header: i18n.text("organizationPath"), cell: ({ getValue }) => <code className="pi-code pi-org-path">{String(getValue())}</code> },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <OrganizationStatusBadge status={row.original.status} i18n={i18n} /> },
    {
      id: "actions",
      header: () => <span className="pi-sr-only">{i18n.text("actions")}</span>,
      cell: ({ row }) => (
        <Button variant="ghost" className="pi-row-action" aria-label={`${i18n.text("organizationDetails")}: ${row.original.name}`} onClick={(event) => { event.stopPropagation(); openDetails(row.original); }}>
          <MoreHorizontal aria-hidden="true" size={18} />
        </Button>
      ),
    },
  ], [i18n, openDetails]);
  const table = useReactTable({ data: items, columns, getCoreRowModel: getCoreRowModel() });

  const resetPagination = useCallback(() => {
    setAfterId(undefined);
    setBackStack([]);
  }, []);

  const loadParentCandidates = useCallback((search: string, signal?: AbortSignal): Promise<OrganizationPage> => client.list({
    pageSize: 200,
    ...(search.trim() ? { search: search.trim() } : {}),
    status: "active",
  }, signal), [client]);

  const save = async (value: OrganizationUnitInput) => {
    const saved = editing ? await client.update(editing, value) : await client.create(value);
    setEditing(undefined);
    setNotice(i18n.text("organizationSaved"));
    setSelected(saved);
    resetPagination();
    setRevision((current) => current + 1);
  };

  const changeStatus = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === "active" ? "disabled" : "active";
    try {
      await client.update(statusTarget, editableInput(statusTarget, nextStatus));
      setStatusTarget(undefined);
      setSelected(undefined);
      setNotice(i18n.text("organizationStatusUpdated"));
      resetPagination();
      setRevision((current) => current + 1);
    } catch (error) {
      setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"));
      setStatusTarget(undefined);
    }
  };

  return (
    <main className="pi-page" lang={i18n.locale} data-product-list-page>
      <header className="pi-page-header">
        <div>
          <p className="pi-eyebrow">Praxis Identity</p>
          <h1>{i18n.text("organizationsTitle")}</h1>
          <p className="pi-page-description">{i18n.text("organizationsDescription")}</p>
        </div>
        <Button ref={primaryAction} variant="primary" disabled={!mayCreate} onClick={() => setEditing(null)} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined} data-product-list-editor-trigger="create">
          <Plus aria-hidden="true" size={17} />{i18n.text("createOrganization")}
        </Button>
      </header>

      <section className="pi-authority" aria-labelledby="pi-organization-authority-title">
        <ShieldCheck aria-hidden="true" size={19} />
        <div><h2 id="pi-organization-authority-title">{i18n.text("organizationAuthorityTitle")}</h2><p>{i18n.text("organizationAuthorityBody")}</p></div>
        <span className="pi-read-only"><Network aria-hidden="true" size={14} />{i18n.text("tenantScoped")}</span>
      </section>

      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
      {failure && loadState === "ready" ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{organizationFailureMessage(failure, i18n)}</div> : null}

      <section className="pi-workspace" aria-label={i18n.text("organizationsTitle")} data-product-list-primary>
        <div className="pi-toolbar" data-product-list-query>
          <label className="pi-search">
            <span className="pi-sr-only">{i18n.text("organizationSearchLabel")}</span>
            <Search aria-hidden="true" size={16} />
            <Input unstyled value={query} maxLength={256} onChange={(event) => { setQuery(event.target.value); resetPagination(); }} placeholder={i18n.text("organizationSearchPlaceholder")} />
          </label>
          <label className="pi-filter">
            <span>{i18n.text("organizationStatusFilter")}</span>
            <Select value={status} onChange={(event) => { setStatus(event.target.value as typeof status); resetPagination(); }}>
              <SelectOption value="all">{i18n.text("allOrganizationStatuses")}</SelectOption>
              <SelectOption value="active">{i18n.text("active")}</SelectOption>
              <SelectOption value="disabled">{i18n.text("organizationDisabled")}</SelectOption>
            </Select>
          </label>
          <span className="pi-current-page">{i18n.text("organizationResultCount", { visible: items.length, total: pageTotal })}</span>
          <Button variant="ghost" onClick={() => setRevision((current) => current + 1)} disabled={loadState === "loading"}><RefreshCw aria-hidden="true" size={16} />{i18n.text("refresh")}</Button>
        </div>

        <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <StatePanel kind="loading" title={i18n.text("organizationLoading")} /> : null}
          {loadState === "denied" ? <StatePanel kind="error" title={i18n.text("organizationForbidden")} /> : null}
          {loadState === "error" ? <StatePanel kind="error" title={organizationFailureMessage(failure, i18n)} action={<Button onClick={() => void load()}>{i18n.text("retry")}</Button>} /> : null}
          {loadState === "ready" && items.length === 0 && !deferredQuery.trim() && status === "all" ? <StatePanel kind="empty" title={i18n.text("organizationEmptyTitle")} body={i18n.text("organizationEmptyBody")} action={mayCreate ? <Button variant="primary" onClick={() => setEditing(null)} data-product-list-editor-trigger="create">{i18n.text("createOrganization")}</Button> : undefined} /> : null}
          {loadState === "ready" && items.length === 0 && (Boolean(deferredQuery.trim()) || status !== "all") ? <StatePanel kind="empty" title={i18n.text("organizationNoMatchesTitle")} body={i18n.text("organizationNoMatchesBody")} /> : null}
          {loadState === "ready" && items.length > 0 ? (
            <>
              <table className="pi-table">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.organizationUnitId} tabIndex={0} onClick={() => openDetails(row.original)} onKeyDown={(event) => { if (event.key === "Enter") openDetails(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
              <div className="pi-mobile-list">{items.map((item) => <Button unstyled className="pi-mobile-card" key={item.organizationUnitId} onClick={() => openDetails(item)}><span><strong>{item.name}</strong><OrganizationStatusBadge status={item.status} i18n={i18n} /></span><small>{item.code} · {item.nodeType}</small><small className="pi-code">{item.path}</small></Button>)}</div>
            </>
          ) : null}
        </div>
        {loadState === "ready" ? <div className="pi-pagination" aria-label={i18n.text("pageNumber", { page: backStack.length + 1 })}>
          <Button disabled={backStack.length === 0} onClick={() => {
            const previous = backStack[backStack.length - 1] ?? "";
            setBackStack((current) => current.slice(0, -1));
            setAfterId(previous || undefined);
          }}>{i18n.text("previousPage")}</Button>
          <span>{i18n.text("pageNumber", { page: backStack.length + 1 })}</span>
          <Button disabled={!hasNextPage || !nextId} onClick={() => {
            if (!nextId) return;
            setBackStack((current) => [...current, afterId ?? ""]);
            setAfterId(nextId);
          }}>{i18n.text("nextPage")}</Button>
        </div> : null}
      </section>

      <OrganizationDrawer
        item={selected}
        i18n={i18n}
        mayUpdate={mayUpdate}
        onClose={() => setSelected(undefined)}
        onEdit={(item) => { setSelected(undefined); setEditing(item); }}
        onChangeStatus={(item) => setStatusTarget(item)}
      />
      <OrganizationEditor open={editing !== undefined} record={editing ?? null} organizations={items} loadParentCandidates={loadParentCandidates} i18n={i18n} onOpenChange={(open) => { if (!open) setEditing(undefined); }} onSave={save} />
      <StatusDialog target={statusTarget} i18n={i18n} onClose={() => setStatusTarget(undefined)} onConfirm={() => void changeStatus()} />
    </main>
  );
}

function OrganizationEditor({ open, record, organizations, loadParentCandidates, i18n, onOpenChange, onSave }: {
  open: boolean;
  record: OrganizationUnit | null;
  organizations: OrganizationUnit[];
  loadParentCandidates(search: string, signal?: AbortSignal): Promise<OrganizationPage>;
  i18n: Translator;
  onOpenChange(open: boolean): void;
  onSave(value: OrganizationUnitInput): Promise<void>;
}) {
  const [values, setValues] = useState<OrganizationUnitInput>(emptyOrganizationInput());
  const [errors, setErrors] = useState<Partial<Record<keyof OrganizationUnitInput, string>>>({});
  const [failure, setFailure] = useState<ApiFailure>();
  const [submitting, setSubmitting] = useState(false);
  const [parentQuery, setParentQuery] = useState("");
  const [parentCandidates, setParentCandidates] = useState<OrganizationUnit[]>([]);
  const [parentTotal, setParentTotal] = useState(0);
  const [parentsLoading, setParentsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues(record ? editableInput(record) : emptyOrganizationInput());
    setErrors({});
    setFailure(undefined);
    setSubmitting(false);
    setParentQuery("");
  }, [open, record]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      setParentsLoading(true);
      void loadParentCandidates(parentQuery, controller.signal).then((page) => {
        setParentCandidates(page.items);
        setParentTotal(page.total);
      }).catch((error: unknown) => {
        if (!controller.signal.aborted) setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"));
      }).finally(() => {
        if (!controller.signal.aborted) setParentsLoading(false);
      });
    }, 200);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [loadParentCandidates, open, parentQuery]);

  const selectableParents = parentCandidates.filter((item) => item.organizationUnitId !== record?.organizationUnitId && !item.ancestorIds.includes(record?.organizationUnitId ?? ""));
  const currentParent = record?.parentId ? organizations.find((item) => item.organizationUnitId === record.parentId) : undefined;
  if (record?.parentId && !selectableParents.some((item) => item.organizationUnitId === record.parentId)) {
    selectableParents.unshift(currentParent ?? { ...record, organizationUnitId: record.parentId, name: record.parentId, code: record.parentId, parentId: undefined });
  }
  const update = <Key extends keyof OrganizationUnitInput>(key: Key, value: OrganizationUnitInput[Key]) => setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateOrganization(values, i18n);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setSubmitting(true);
    setFailure(undefined);
    try {
      await onSave({ ...values, name: values.name.trim(), code: values.code.trim(), parentId: values.parentId || undefined });
    } catch (error) {
      setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!submitting) onOpenChange(next); }}>
      <DialogContent title={record ? i18n.text("editOrganizationTitle") : i18n.text("createOrganizationTitle")} description={i18n.text("organizationEditorDescription")} closeLabel={i18n.text("close")} editor={record ? "edit" : "create"}>
        <form className="pi-form pi-dialog-editor-form" onSubmit={submit}>
          <div className="pi-dialog-scroll" data-product-list-editor-scroll>
            <div className="pi-form-grid">
            <Field label={i18n.text("organization")} help={i18n.text("organizationNameHelp")} error={errors.name} htmlFor="pi-org-name"><Input id="pi-org-name" autoFocus value={values.name} maxLength={256} aria-invalid={Boolean(errors.name)} onChange={(event) => update("name", event.target.value)} /></Field>
            <Field label={i18n.text("organizationCode")} help={i18n.text("organizationCodeHelp")} error={errors.code} htmlFor="pi-org-code"><Input id="pi-org-code" className="pi-code-input" value={values.code} maxLength={128} aria-invalid={Boolean(errors.code)} onChange={(event) => update("code", event.target.value)} /></Field>
            <Field label={i18n.text("organizationType")} help={i18n.text("organizationTypeHelp")} htmlFor="pi-org-type"><Select id="pi-org-type" value={values.nodeType} onChange={(event) => update("nodeType", event.target.value as OrganizationNodeType)}>{organizationNodeTypes.map((value) => <SelectOption key={value} value={value}>{value}</SelectOption>)}</Select></Field>
            <Field label={i18n.text("organizationParent")} help={i18n.text("organizationParentHelp")} htmlFor="pi-org-parent">
              <div className="pi-parent-picker">
                <Input value={parentQuery} maxLength={256} onChange={(event) => setParentQuery(event.target.value)} placeholder={i18n.text("organizationParentSearch")} aria-label={i18n.text("organizationParentSearch")} />
                <Select id="pi-org-parent" value={values.parentId ?? ""} onChange={(event) => update("parentId", event.target.value || undefined)}>
                  <SelectOption value="">{i18n.text("organizationRoot")}</SelectOption>
                  {selectableParents.sort(compareHierarchy).map((item) => <SelectOption key={item.organizationUnitId} value={item.organizationUnitId}>{"—".repeat(Math.min(item.depth, 6))} {item.name} · {item.code}</SelectOption>)}
                </Select>
                <small>{parentsLoading ? i18n.text("organizationParentLoading") : i18n.text("organizationParentResults", { visible: selectableParents.length, total: parentTotal })}</small>
              </div>
            </Field>
            <Field label={i18n.text("organizationSortOrder")} help={i18n.text("organizationSortOrderHelp")} error={errors.sortOrder} htmlFor="pi-org-sort"><Input id="pi-org-sort" type="number" min={-1_000_000} max={1_000_000} step={1} value={values.sortOrder} aria-invalid={Boolean(errors.sortOrder)} onChange={(event) => update("sortOrder", Number(event.target.value))} /></Field>
            </div>
            {failure ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{organizationFailureMessage(failure, i18n)}</div> : null}
          </div>
          <div className="pi-dialog-actions" data-product-list-editor-actions><Button type="button" onClick={() => onOpenChange(false)} disabled={submitting} data-product-list-editor-cancel>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={submitting} data-product-list-editor-submit>{submitting ? i18n.text("savingOrganization") : i18n.text("saveOrganization")}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function OrganizationDrawer({ item, i18n, mayUpdate, onClose, onEdit, onChangeStatus }: {
  item?: OrganizationUnit;
  i18n: Translator;
  mayUpdate: boolean;
  onClose(): void;
  onEdit(item: OrganizationUnit): void;
  onChangeStatus(item: OrganizationUnit): void;
}) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => { if (!open) onClose(); }}>
      {item ? <DialogContent kind="drawer" title={item.name} description={item.code} closeLabel={i18n.text("close")}>
        <div className="pi-drawer-body">
          <OrganizationStatusBadge status={item.status} i18n={i18n} />
          <Definition label={i18n.text("organizationIdentifier")} value={item.organizationUnitId} code />
          <Definition label={i18n.text("organizationType")} value={item.nodeType} />
          <Definition label={i18n.text("organizationPath")} value={item.path} code />
          <Definition label={i18n.text("organizationParent")} value={item.parentId ?? i18n.text("organizationRoot")} code={Boolean(item.parentId)} />
          <Definition label={i18n.text("organizationDepth")} value={String(item.depth)} />
          <Definition label={i18n.text("organizationSortOrder")} value={String(item.sortOrder)} />
        </div>
        {mayUpdate ? <div className="pi-drawer-actions"><Button onClick={() => onChangeStatus(item)}>{item.status === "active" ? i18n.text("disableOrganization") : i18n.text("enableOrganization")}</Button><Button variant="primary" onClick={() => onEdit(item)} data-product-list-editor-trigger="edit"><Pencil aria-hidden="true" size={16} />{i18n.text("editOrganization")}</Button></div> : null}
      </DialogContent> : null}
    </Dialog>
  );
}

function StatusDialog({ target, i18n, onClose, onConfirm }: { target?: OrganizationUnit; i18n: Translator; onClose(): void; onConfirm(): void }) {
  const enabling = target?.status === "disabled";
  return (
    <AlertDialog open={Boolean(target)} onOpenChange={(open) => { if (!open) onClose(); }}>
      {target ? <AlertDialogContent title={i18n.text(enabling ? "enableOrganizationTitle" : "disableOrganizationTitle")} description={i18n.text(enabling ? "enableOrganizationDescription" : "disableOrganizationDescription")}>
        <div className="pi-impact-key"><Building2 aria-hidden="true" size={17} /><strong>{target.name}</strong><code>{target.code}</code><small>{target.path}</small></div>
        <div className="pi-dialog-actions"><AlertDialogCancel asChild><Button>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant={enabling ? "primary" : "danger"} onClick={onConfirm}>{i18n.text(enabling ? "enableOrganization" : "disableOrganization")}</Button></AlertDialogAction></div>
      </AlertDialogContent> : null}
    </AlertDialog>
  );
}

function Definition({ label, value, code = false }: { label: string; value: string; code?: boolean }) {
  return <div className="pi-definition"><span className="pi-definition-label">{label}</span>{code ? <code className="pi-code">{value}</code> : <span>{value}</span>}</div>;
}

function OrganizationStatusBadge({ status, i18n }: { status: OrganizationStatus; i18n: Translator }) {
  return <Badge tone={status === "active" ? "success" : "neutral"}>{status === "active" ? i18n.text("active") : i18n.text("organizationDisabled")}</Badge>;
}

function StatePanel({ kind, title, body, action }: { kind: "loading" | "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) {
  return <div className={`pi-state pi-state--${kind}`} role={kind === "error" ? "alert" : "status"}>{kind === "loading" ? <span className="pi-spinner" /> : kind === "error" ? <AlertTriangle aria-hidden="true" size={24} /> : <Building2 aria-hidden="true" size={26} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>;
}

function emptyOrganizationInput(): OrganizationUnitInput {
  return { name: "", code: "", nodeType: "department", sortOrder: 100 };
}

function editableInput(item: OrganizationUnit, status?: OrganizationStatus): OrganizationUnitInput & { status?: OrganizationStatus } {
  return { name: item.name, code: item.code, nodeType: item.nodeType, parentId: item.parentId, sortOrder: item.sortOrder, ...(status ? { status } : {}) };
}

function validateOrganization(value: OrganizationUnitInput, i18n: Translator): Partial<Record<keyof OrganizationUnitInput, string>> {
  const errors: Partial<Record<keyof OrganizationUnitInput, string>> = {};
  const name = value.name.trim();
  const code = value.code.trim();
  if (name.length < 1 || name.length > 256 || /[\u0000\r\n<>]/.test(name)) errors.name = i18n.text("invalidOrganizationName");
  if (code.length < 1 || code.length > 128 || /[\u0000\r\n<>]/.test(code)) errors.code = i18n.text("invalidOrganizationCode");
  if (!Number.isSafeInteger(value.sortOrder) || value.sortOrder < -1_000_000 || value.sortOrder > 1_000_000) errors.sortOrder = i18n.text("invalidSortOrder");
  return errors;
}

function compareHierarchy(left: OrganizationUnit, right: OrganizationUnit): number {
  return left.path.localeCompare(right.path) || left.sortOrder - right.sortOrder || left.name.localeCompare(right.name);
}

function organizationFailureMessage(failure: ApiFailure | undefined, i18n: Translator): string {
  if (!failure) return i18n.text("genericOrganizationError");
  if (failure.status === 401) return i18n.text("organizationSessionExpired");
  if (failure.status === 403) return i18n.text("organizationForbidden");
  if (failure.status === 404) return i18n.text("organizationNotFound");
  if (failure.status === 409 || failure.status === 412) return i18n.text("organizationConflict");
  return i18n.text("genericOrganizationError");
}
