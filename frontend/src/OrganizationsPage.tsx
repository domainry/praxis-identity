import {OrganizationMove} from "./OrganizationMove";
import { organizationTree, organizationChoices } from "./organizations";
import { OrganizationTree } from "./components/OrganizationTree";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, Building2, CheckCircle2, Pencil, Plus, RefreshCw, Search } from "lucide-react";
import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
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
  type PageSizeOption,
  type RowAction,
} from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  ApiFailure,
  organizationClient,
  organizationNodeTypes,
  organizationPermissions,
  type OrganizationNodeType,
  type OrganizationPage,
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
  const [units, setUnits] = useState<OrganizationUnit[]>([]);
  const [serverPage, setServerPage] = useState<OrganizationPage>({ items: [], pageSize: DEFAULT_PAGE_SIZE, total: 0, hasNext: false });
  const [cursor, setCursor] = useState<string>();
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [status, setStatus] = useState<"all" | OrganizationStatus>("all");
  const [branch, setBranch] = useState("");
  const tree = useMemo(() => organizationTree(units), [units]);
  const current = tree.byId.get(branch);
  const branchItems = useMemo(() => {
    if (!current) return [];
    const term = deferredQuery.trim().toLowerCase();
    return tree.nodes
      .filter(({ unit, parents, path }) =>
        (unit === current || parents.includes(current.organizationUnitId)) &&
        (status === "all" || status === unit.status) &&
        (!term || [unit.code, unit.organizationUnitId, path, i18n.text('unit_' + unit.nodeType as `unit_${OrganizationNodeType}`)].some(text => text.toLowerCase().includes(term))))
      .map(node => node.unit);
  }, [tree, deferredQuery, status, current, i18n]);
  const items = current ? branchItems : serverPage.items;
  const pageTotal = current ? branchItems.length : serverPage.total;
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<OrganizationUnit>();
  const [editing, setEditing] = useState<OrganizationUnit | null>();
  const [statusTarget, setStatusTarget] = useState<OrganizationUnit>();
  const [move,setMove]=useState<{from:string,to:string}>()
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);
  const treeSequence = useRef(0);
  const treeLoadedRevision = useRef(-1);
  const primaryAction = useRef<HTMLButtonElement | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    const sequence = ++requestSequence.current;
    setLoadState("loading");
    setFailure(undefined);
    if (!mayRead) {
      setUnits([]);
      setServerPage({ items: [], pageSize, total: 0, hasNext: false });
      setLoadState("denied");
      return;
    }
    const trimmedSearch = deferredQuery.trim();
    const isInitialUnfiltered = !cursor && !trimmedSearch && status === "all";
    try {
      const page = await client.list(
        {
          ...(cursor ? { afterId: cursor } : {}),
          pageSize,
          ...(trimmedSearch ? { search: trimmedSearch } : {}),
          ...(status === "all" ? {} : { status }),
        },
        signal,
      );
      if (requestSequence.current !== sequence || signal?.aborted) return;
      setServerPage(page);
      setLoadState("ready");

      if (treeLoadedRevision.current !== revision) {
        treeLoadedRevision.current = revision;
        const currentTreeSeq = ++treeSequence.current;
        if (isInitialUnfiltered && !page.hasNext) {
          setUnits(page.items);
        } else {
          void (async () => {
            try {
              const allUnits: OrganizationUnit[] = isInitialUnfiltered ? [...page.items] : [];
              const seen = new Set<string>();
              let afterId: string | undefined = isInitialUnfiltered ? page.nextId : undefined;
              if (isInitialUnfiltered && afterId) seen.add(afterId);
              do {
                const part = await client.list({ ...(afterId ? { afterId } : {}), pageSize: 200 }, signal);
                if (treeSequence.current !== currentTreeSeq || signal?.aborted) return;
                allUnits.push(...part.items);
                if (!part.hasNext) break;
                if (!part.nextId || seen.has(part.nextId)) break;
                seen.add(part.nextId);
                afterId = part.nextId;
              } while (true);
              if (treeSequence.current === currentTreeSeq && !signal?.aborted) {
                setUnits(allUnits);
              }
            } catch {
              // Keep existing tree units if background tree hydration fails
            }
          })();
        }
      }
    } catch (error) {
      if (requestSequence.current !== sequence || signal?.aborted) return;
      const apiFailure = error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
      setFailure(apiFailure);
      setLoadState(apiFailure.status === 403 ? "denied" : "error");
      return undefined;
    }
  }, [client, cursor, deferredQuery, mayRead, pageSize, revision, status]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => { controller.abort(); requestSequence.current += 1; };
  }, [load]);

  const openDetails = useCallback((item: OrganizationUnit) => setSelected((current) => (current?.organizationUnitId === item.organizationUnitId ? undefined : item)), []);
  const columns = useMemo<ColumnDef<OrganizationUnit>[]>(() => [
    {
      accessorKey: "name",
      header: i18n.text("organization"),
      cell: ({ row }) => (
        <span className="pi-organization-name">
          <i aria-hidden="true" />
          <span><strong>{row.original.name}</strong></span>
        </span>
      ),
    },
    { accessorKey: "code", header: i18n.text("organizationCode"), cell: ({ getValue }) => <code className="pi-code">{String(getValue())}</code> },
    { accessorKey: "nodeType", header: i18n.text("organizationType"), cell: ({ row }) => i18n.text(`unit_${row.original.nodeType}`) },
    { accessorKey: "parentId", header: i18n.text("organizationParent"), cell: ({ row }) => {
      const id = row.original.parentId;
      return id ? tree.byId.get(id)?.name ?? id : i18n.text("organizationRoot");
    } },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <OrganizationStatusBadge status={row.original.status} i18n={i18n} /> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const unit = row.original;
        const actions: RowAction[] = [];
        if (host.openWorkflow && unit.status === "active") actions.push({
          key: "department", label: "部门授权", onSelect: () => host.openWorkflow?.("department", unit.organizationUnitId),
        });
        if (mayUpdate) {
          actions.push({ key: "edit", label: i18n.text("rowActionEdit"), onSelect: () => setEditing(unit) });
          actions.push({
            key: "status",
            label: i18n.text(unit.status === "active" ? "rowActionDisable" : "rowActionEnable"),
            danger: unit.status === "active",
            onSelect: () => setStatusTarget(unit),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, mayUpdate, openDetails, tree]);
  const table = useReactTable({ data: items, columns, getCoreRowModel: getCoreRowModel() });

  const resetPagination = () => {
    setCursor(undefined);
    setCursorHistory([]);
  };
  const resetFilters = () => { setQuery(""); setStatus("all"); resetPagination(); };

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
        <PageIntro title={i18n.text("organizationsTitle")} description={i18n.text("organizationsDescription")}
          help={i18n.text("organizationAuthorityTitle")} scope={i18n.text("tenantScoped")}>
          <p>{i18n.text("organizationAuthorityBody")}</p>
        </PageIntro>
        <Button ref={primaryAction} variant="primary" disabled={!mayCreate} onClick={() => setEditing(null)} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined} data-product-list-editor-trigger="create">
          <Plus aria-hidden="true" size={17} />{i18n.text(current?.status === "active" ? "orgChild" : "createOrganization")}
        </Button>
      </header>


      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
      {failure && loadState === "ready" ? <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{organizationFailureMessage(failure, i18n)}</div> : null}

      <div className="pi-org-layout">
      {loadState === "ready" && <OrganizationTree move={mayUpdate?(from,to)=>setMove({from,to}):undefined} tree={tree} current={current?.organizationUnitId ?? ""} i18n={i18n}
        select={id => { setBranch(id); resetFilters(); }} />}
      <section className="pi-workspace pi-org-results" aria-label={i18n.text("organizationsTitle")} data-product-list-primary>
        {loadState === "ready" && <div className="pi-org-context">
          <strong>{current ? tree.paths.get(current.organizationUnitId) : i18n.text("orgAll")}</strong>
          {current && <span>{i18n.text("orgBranch")}</span>}
          <span className="pi-current-page">{i18n.text("organizationResultCount", { visible: items.length, total: pageTotal })}</span>
        </div>}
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
          {(query || status !== "all") && <Button variant="ghost" onClick={resetFilters}>{i18n.text("orgClear")}</Button>}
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
              <table className="pi-table pi-units">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.organizationUnitId} tabIndex={0} onClick={() => openDetails(row.original)} onKeyDown={(event) => { if (event.key === "Enter") openDetails(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
              </table>
              <div className="pi-mobile-list">{items.map((item) => <Button unstyled className="pi-mobile-card" key={item.organizationUnitId} onClick={() => openDetails(item)}><span><strong>{item.name}</strong><OrganizationStatusBadge status={item.status} i18n={i18n} /></span><small>{item.code} · {i18n.text(`unit_${item.nodeType}`)}</small>{item.parentId && <small>{tree.paths.get(item.organizationUnitId)}</small>}</Button>)}</div>
            </>
          ) : null}
        </div>
        {loadState === "ready" && !current ? (
          <PaginationBar
            page={cursorHistory.length + 1}
            pageSize={pageSize}
            itemCount={serverPage.items.length}
            total={serverPage.total}
            hasPrevious={cursorHistory.length > 0}
            hasNext={Boolean(serverPage.hasNext && serverPage.nextId)}
            i18n={i18n}
            onPrevious={() => {
              const history = [...cursorHistory];
              setCursor(history.pop());
              setCursorHistory(history);
            }}
            onNext={() => {
              setCursorHistory((history) => [...history, cursor]);
              setCursor(serverPage.nextId);
            }}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCursor(undefined);
              setCursorHistory([]);
            }}
          />
        ) : null}
      </section>
      </div>

      <OrganizationDrawer
        item={selected}
        tree={tree}
        i18n={i18n}
        mayUpdate={mayUpdate}
        onClose={() => setSelected(undefined)}
        onEdit={(item) => { setSelected(undefined); setEditing(item); }}
        onChangeStatus={(item) => setStatusTarget(item)}
      />
      <OrganizationEditor open={editing !== undefined} record={editing ?? null} organizations={units} defaultParent={current?.status === "active" ? current.organizationUnitId : undefined} i18n={i18n} onOpenChange={(open) => { if (!open) setEditing(undefined); }} onSave={save} />
      {move&&<OrganizationMove host={host} units={units} {...move} close={refresh=>{setMove(undefined);if(refresh)setRevision(n=>n+1)}}/>}
      <StatusDialog path={statusTarget && tree.paths.get(statusTarget.organizationUnitId)} target={statusTarget} i18n={i18n} onClose={() => setStatusTarget(undefined)} onConfirm={() => void changeStatus()} />
    </main>
  );
}

function OrganizationEditor({ open, record, organizations, defaultParent, i18n, onOpenChange, onSave }: {
  open: boolean;
  record: OrganizationUnit | null;
  organizations: OrganizationUnit[];
  defaultParent?: string;
  i18n: Translator;
  onOpenChange(open: boolean): void;
  onSave(value: OrganizationUnitInput): Promise<void>;
}) {
  const [values, setValues] = useState<OrganizationUnitInput>(emptyOrganizationInput());
  const [errors, setErrors] = useState<Partial<Record<keyof OrganizationUnitInput, string>>>({});
  const [failure, setFailure] = useState<ApiFailure>();
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!open) return;
    setValues(record ? editableInput(record) : { ...emptyOrganizationInput(), parentId: defaultParent });
    setErrors({});
    setFailure(undefined);
    setSubmitting(false);
  }, [open, record, defaultParent]);

  const selectableParents = useMemo(() => organizationChoices(organizations, record ?? undefined), [organizations, record]);
  const update = <Key extends keyof OrganizationUnitInput>(key: Key, value: OrganizationUnitInput[Key]) => setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateOrganization(values, i18n, record?.code);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    setSubmitting(true);
    setFailure(undefined);
    try {
      await onSave({ ...values, name: values.name.trim(), code: values.code.trim(), parentId: values.parentId || undefined });
    } catch (error) {
      const apiFailure = error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
      if (apiFailure.code === "backend.identity.organization_unit_code_exists") setErrors((current) => ({ ...current, code: i18n.text("organizationCodeExists") }));
      if (apiFailure.code === "invalid_organization_unit_code") setErrors((current) => ({ ...current, code: i18n.text("invalidOrganizationCode") }));
      setFailure(apiFailure);
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!submitting) onOpenChange(next); }}>
      <DialogContent title={i18n.text(record ? "editOrganizationTitle" : defaultParent ? "orgChild" : "createOrganizationTitle")} description={i18n.text(record ? "organizationEditorDescription" : "organizationCreateDescription")} closeLabel={i18n.text("close")} editor={record ? "edit" : "create"}>
        <form className="pi-form pi-dialog-editor-form" onSubmit={submit}>
          <div className="pi-dialog-scroll" data-product-list-editor-scroll>
            <div className="pi-form-grid">
            <Field label={i18n.text("organization")} help={i18n.text("organizationNameHelp")} error={errors.name} htmlFor="pi-org-name"><Input id="pi-org-name" autoFocus value={values.name} maxLength={256} aria-invalid={Boolean(errors.name)} onChange={(event) => update("name", event.target.value)} /></Field>
            <Field label={i18n.text("organizationCode")} help={i18n.text("organizationCodeHelp")} error={errors.code} htmlFor="pi-org-code"><Input id="pi-org-code" className="pi-code-input" value={values.code} maxLength={128} aria-invalid={Boolean(errors.code)} onChange={(event) => update("code", event.target.value)} /></Field>
            <Field label={i18n.text("organizationType")} help={i18n.text("organizationTypeHelp")} htmlFor="pi-org-type"><Select id="pi-org-type" value={values.nodeType} onChange={(event) => update("nodeType", event.target.value as OrganizationNodeType)}>{organizationNodeTypes.map((value) => <SelectOption key={value} value={value}>{i18n.text(`unit_${value}`)}</SelectOption>)}</Select></Field>
            <Field label={i18n.text("organizationParent")} help={i18n.text("organizationParentHelp")} htmlFor="pi-org-parent">
              <praxis-choice config={{ inputId: "pi-org-parent", label: i18n.text("organizationParent"), value: values.parentId ?? "",
                placeholder: i18n.text("organizationRoot"), options: selectableParents,
                onPick: value => update("parentId", value || undefined) }} />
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

function OrganizationDrawer({ item, tree, i18n, mayUpdate, onClose, onEdit, onChangeStatus }: {
  item?: OrganizationUnit;
  tree: ReturnType<typeof organizationTree>;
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
          <Definition label={i18n.text("organizationType")} value={i18n.text(`unit_${item.nodeType}`)} />
          <Definition label={i18n.text("organizationPath")} value={tree.paths.get(item.organizationUnitId) ?? item.name} />
          <Definition label={i18n.text("organizationParent")} value={item.parentId ? tree.byId.get(item.parentId)?.name ?? item.parentId : i18n.text("organizationRoot")} />
          <Definition label={i18n.text("organizationDepth")} value={String(item.depth)} />
          <Definition label={i18n.text("organizationSortOrder")} value={String(item.sortOrder)} />
        </div>
        {mayUpdate ? <div className="pi-drawer-actions"><Button onClick={() => onChangeStatus(item)}>{item.status === "active" ? i18n.text("disableOrganization") : i18n.text("enableOrganization")}</Button><Button variant="primary" onClick={() => onEdit(item)} data-product-list-editor-trigger="edit"><Pencil aria-hidden="true" size={16} />{i18n.text("editOrganization")}</Button></div> : null}
      </DialogContent> : null}
    </Dialog>
  );
}

function StatusDialog({ target, path, i18n, onClose, onConfirm }: { target?: OrganizationUnit; path?: string; i18n: Translator; onClose(): void; onConfirm(): void }) {
  const enabling = target?.status === "disabled";
  return (
    <AlertDialog open={Boolean(target)} onOpenChange={(open) => { if (!open) onClose(); }}>
      {target ? <AlertDialogContent title={i18n.text(enabling ? "enableOrganizationTitle" : "disableOrganizationTitle")} description={i18n.text(enabling ? "enableOrganizationDescription" : "disableOrganizationDescription")}>
        <div className="pi-impact-key"><Building2 aria-hidden="true" size={17} /><strong>{target.name}</strong><code>{target.code}</code><small>{path}</small></div>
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

function validateOrganization(value: OrganizationUnitInput, i18n: Translator, originalCode?: string): Partial<Record<keyof OrganizationUnitInput, string>> {
  const errors: Partial<Record<keyof OrganizationUnitInput, string>> = {};
  const name = value.name.trim();
  const code = value.code.trim();
  if (name.length < 1 || name.length > 256 || /[\u0000\r\n<>]/.test(name)) errors.name = i18n.text("invalidOrganizationName");
  // Legacy codes stay editable when unchanged; new or changed codes must use the stable identifier format.
  const strictCode = code === originalCode || /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(code);
  if (code.length < 1 || code.length > 128 || /[\u0000\r\n<>]/.test(code) || !strictCode) errors.code = i18n.text("invalidOrganizationCode");
  if (!Number.isSafeInteger(value.sortOrder) || value.sortOrder < -1_000_000 || value.sortOrder > 1_000_000) errors.sortOrder = i18n.text("invalidSortOrder");
  return errors;
}


function organizationFailureMessage(failure: ApiFailure | undefined, i18n: Translator): string {
  if (!failure) return i18n.text("genericOrganizationError");
  if (failure.code === "backend.identity.organization_unit_code_exists") return i18n.text("organizationCodeExists");
  if (failure.code === "invalid_organization_unit_code") return i18n.text("invalidOrganizationCode");
  if (failure.code === "invalid_query" || failure.code === "invalid_organization_unit_query" || failure.code === "invalid_organization_query") return i18n.text("organizationSearchInvalid");
  if (failure.status === 401) return i18n.text("organizationSessionExpired");
  if (failure.status === 403) return i18n.text("organizationForbidden");
  if (failure.status === 404) return i18n.text("organizationNotFound");
  if (failure.status === 409 || failure.status === 412) return i18n.text("organizationConflict");
  if (failure.status >= 500) return i18n.text("organizationServiceUnavailable");
  return i18n.text("genericOrganizationError");
}
