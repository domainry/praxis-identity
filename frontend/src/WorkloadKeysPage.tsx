import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, type VisibilityState, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, Columns3, Info, KeyRound, RefreshCw, Search } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ApiFailure,
  workloadKeyClient,
  workloadKeyPermissions,
  type RevokeWorkloadKeyInput,
  type RotateWorkloadKeyInput,
  type WorkloadKey,
  type WorkloadKeyProjectClient,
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
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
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
import { serviceAccountClient, serviceAccountPermissions } from "./project-client";
import { translator, type Translator } from "./i18n";
import { futureMillis, operationKey, validIdentifier, validReason, validatePublicKey, type RotateErrors, type RotateValues } from "./validation";

type LoadState = "loading" | "ready" | "error" | "denied";
type DisplayStatus = "active" | "revoked" | "expired";

export function WorkloadKeysPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => workloadKeyClient(host), [host]);
  const subjectId = host.keyManagement?.subjectId;
  const [accountName, setAccountName] = useState("");
  useEffect(() => {
    setAccountName("");
    if (!subjectId || !host.hasCapability(serviceAccountPermissions.get) || !validIdentifier(subjectId)) return;
    const controller = new AbortController();
    serviceAccountClient(host).get(subjectId, controller.signal)
      .then(account => { if (!controller.signal.aborted) setAccountName(account.name); })
      .catch(() => { /* The subject ID remains visible if the account cannot be resolved. */ });
    return () => controller.abort();
  }, [host, subjectId]);
  const mayRead = host.hasCapability(workloadKeyPermissions.read);
  const mayCreate = host.hasCapability(workloadKeyPermissions.create);
  const mayRevoke = host.hasCapability(workloadKeyPermissions.revoke);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [items, setItems] = useState<WorkloadKey[]>([]);
  const [nextCursor, setNextCursor] = useState<string>();
  const [cursorHistory, setCursorHistory] = useState<Array<string | undefined>>([undefined]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | DisplayStatus>("all");
  const [selected, setSelected] = useState<WorkloadKey>();
  const [rotateOpen, setRotateOpen] = useState(false);
  const [preferredSource, setPreferredSource] = useState<WorkloadKey>();
  const [revokeTarget, setRevokeTarget] = useState<WorkloadKey>();
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);
  const primaryAction = useRef<HTMLButtonElement | null>(null);
  const rotateReturnFocus = useRef<HTMLElement | null>(null);
  const detailsReturnFocus = useRef<HTMLElement | null>(null);
  const revokeReturnFocus = useRef<HTMLElement | null>(null);

  const load = useCallback(async (cursor: string | undefined, limit = pageSize) => {
    const sequence = ++requestSequence.current;
    setLoadState("loading");
    setFailure(undefined);
    setItems([]);
    setNextCursor(undefined);
    if (!mayRead) {
      setLoadState("denied");
      return;
    }
    try {
      const page = await client.list(cursor, limit, subjectId);
      if (requestSequence.current !== sequence) return;
      setItems(page.items);
      setNextCursor(page.nextCursor);
      setLoadState("ready");
    } catch (error) {
      if (requestSequence.current !== sequence) return;
      const apiFailure = error instanceof ApiFailure ? error : new ApiFailure(0, "network_error");
      setFailure(apiFailure);
      setLoadState(apiFailure.status === 403 ? "denied" : "error");
    }
  }, [client, mayRead, pageSize, subjectId]);

  useEffect(() => {
    void load(cursorHistory[pageIndex], pageSize);
  }, [cursorHistory, load, pageIndex, pageSize]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase(i18n.locale);
    return items.filter((item) => {
      const itemStatus = displayStatus(item);
      if (status !== "all" && itemStatus !== status) return false;
      if (!normalized) return true;
      return [item.applicationKey, item.keyId, item.subjectId, item.publicKeyThumbprint]
        .some((value) => value.toLocaleLowerCase(i18n.locale).includes(normalized));
    });
  }, [i18n.locale, items, query, status]);

  const openRotate = useCallback((source?: WorkloadKey) => {
    if (document.activeElement instanceof HTMLElement) rotateReturnFocus.current = document.activeElement;
    setPreferredSource(source);
    setRotateOpen(true);
  }, []);

  const changeRotateOpen = (open: boolean) => {
    setRotateOpen(open);
    if (!open) restoreFocus(rotateReturnFocus.current, primaryAction.current);
  };

  const openDetails = useCallback((item: WorkloadKey, trigger: HTMLElement) => {
    detailsReturnFocus.current = trigger;
    setSelected((current) => (current?.keyId === item.keyId ? undefined : item));
  }, []);

  const closeDetails = () => {
    setSelected(undefined);
    restoreFocus(detailsReturnFocus.current, primaryAction.current);
  };

  const openRevoke = (item: WorkloadKey) => {
    revokeReturnFocus.current = detailsReturnFocus.current;
    setRevokeTarget(item);
    setSelected(undefined);
  };

  const closeRevoke = () => {
    setRevokeTarget(undefined);
    restoreFocus(revokeReturnFocus.current, primaryAction.current);
  };

  const refresh = useCallback(() => {
    setNotice(undefined);
    void load(cursorHistory[pageIndex]);
  }, [cursorHistory, load, pageIndex]);

  const columns = useMemo<ColumnDef<WorkloadKey>[]>(() => [
    textColumn("applicationKey", i18n.text("application")),
    textColumn("keyId", i18n.text("keyId")),
    textColumn("subjectId", i18n.text("subject")),
    {
      id: "status",
      header: i18n.text("status"),
      cell: ({ row }) => <StatusBadge item={row.original} i18n={i18n} />,
    },
    {
      accessorKey: "publicKeyThumbprint",
      header: i18n.text("fingerprint"),
      cell: ({ getValue }) => <code className="pi-code pi-fingerprint">{compact(String(getValue()))}</code>,
    },
    {
      id: "expires",
      header: i18n.text("expires"),
      cell: ({ row }) => <span className="pi-date">{row.original.expiresAtMillis ? i18n.date(row.original.expiresAtMillis) : i18n.text("never")}</span>,
    },
    {
      id: "actions",
      header: i18n.text("actions"),
      enableHiding: false,
      cell: ({ row }) => {
        const key = row.original;
        const actions: RowAction[] = [];
        if (mayCreate && isUsableSource(key)) {
          actions.push({ key: "rotate", label: i18n.text("rowActionRotate"), onSelect: () => openRotate(key) });
        }
        if (mayRevoke && key.status === "active") {
          actions.push({
            key: "revoke",
            label: i18n.text("rowActionRevoke"),
            danger: true,
            onSelect: (trigger) => {
              detailsReturnFocus.current = trigger;
              openRevoke(key);
            },
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, mayCreate, mayRevoke, openDetails, openRotate]);

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ subjectId: false });
  const table = useReactTable({ data: filtered, columns, state: { columnVisibility }, onColumnVisibilityChange: setColumnVisibility, getCoreRowModel: getCoreRowModel() });
  const activeSources = items.filter(isUsableSource);

  const goNext = () => {
    if (!nextCursor) return;
    setCursorHistory((history) => [...history.slice(0, pageIndex + 1), nextCursor]);
    setPageIndex((index) => index + 1);
    setSelected(undefined);
  };

  const goPrevious = () => {
    if (pageIndex === 0) return;
    setPageIndex((index) => index - 1);
    setSelected(undefined);
  };

  return (
    <main className="pi-page" lang={i18n.locale} data-product-list-page>
      <header className="pi-page-header">
        <PageIntro title={host.keyManagement?.title ?? i18n.text("pageTitle")} description={i18n.text("pageDescription")}
          help={i18n.text("authorityTitle")} scope={i18n.text("readOnly")}>
          <p>{i18n.text("authorityBody")}</p>
        </PageIntro>
        <Button ref={primaryAction} variant="primary" disabled={!mayCreate || activeSources.length === 0} onClick={() => openRotate()} title={!mayCreate ? i18n.text("permissionDeniedAction") : undefined} data-product-list-editor-trigger="create">
          <KeyRound aria-hidden="true" size={17} />
          {i18n.text("rotateKey")}
        </Button>
      </header>
      {host.keyManagement && <div ref={host.keyManagement.tabs} />}
      {subjectId && <div className="pi-key-subject">
        <span>{i18n.text("serviceAccount")} · {accountName && <strong>{accountName} </strong>}<code>{subjectId}</code></span>
        <Button type="button" variant="ghost" onClick={host.keyManagement?.clearSubject}>{i18n.text("allSigningKeys")}</Button>
      </div>}


      {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 aria-hidden="true" size={18} /><span>{notice}</span><Button unstyled onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}

      <section className="pi-workspace" aria-label={i18n.text("pageTitle")} data-product-list-primary>
        <div className="pi-toolbar" data-product-list-query>
          <label className="pi-search">
            <span className="pi-sr-only">{i18n.text("searchLabel")}</span>
            <Search aria-hidden="true" size={16} />
            <Input unstyled value={query} onChange={(event) => setQuery(event.target.value)} placeholder={i18n.text("searchPlaceholder")} />
          </label>
          <label className="pi-filter">
            <span>{i18n.text("statusFilter")}</span>
            <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
              <SelectOption value="all">{i18n.text("allStatuses")}</SelectOption>
              <SelectOption value="active">{i18n.text("active")}</SelectOption>
              <SelectOption value="expired">{i18n.text("expired")}</SelectOption>
              <SelectOption value="revoked">{i18n.text("revoked")}</SelectOption>
            </Select>
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="pi-columns-trigger"><Columns3 aria-hidden="true" size={16} />{i18n.text("columns")}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="pi-columns-menu" align="end">
              {table.getAllLeafColumns().filter((column) => column.getCanHide()).map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onSelect={(event) => event.preventDefault()}
                  onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                >
                  {columnHeader(column.id, i18n)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="pi-current-page"><Info aria-hidden="true" size={14} />{i18n.text("currentPageOnly")}</span>
          <Button variant="ghost" onClick={refresh} disabled={loadState === "loading"}>
            <RefreshCw aria-hidden="true" size={16} />{i18n.text("refresh")}
          </Button>
        </div>

        <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <StatePanel kind="loading" title={i18n.text("loading")} /> : null}
          {loadState === "denied" ? <StatePanel kind="error" title={i18n.text("forbidden")} /> : null}
          {loadState === "error" ? (
            <StatePanel kind="error" title={failureMessage(failure, i18n)} action={<Button onClick={refresh}>{i18n.text("retry")}</Button>} />
          ) : null}
          {loadState === "ready" && items.length === 0 ? <StatePanel kind="empty" title={i18n.text(subjectId ? "noLinkedKeys" : "emptyTitle")} body={i18n.text("emptyBody")} /> : null}
          {loadState === "ready" && items.length > 0 && filtered.length === 0 ? <StatePanel kind="empty" title={i18n.text("noMatchesTitle")} body={i18n.text("noMatchesBody")} /> : null}
          {loadState === "ready" && filtered.length > 0 ? (
            <>
              <table className="pi-table">
                <thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead>
                <tbody>{table.getRowModel().rows.map((row) => (
                  <tr key={`${row.original.applicationKey}:${row.original.keyId}`} tabIndex={0} onClick={(event) => openDetails(row.original, event.currentTarget)} onKeyDown={(event) => { if (event.key === "Enter") openDetails(row.original, event.currentTarget); }}>
                    {row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}
                  </tr>
                ))}</tbody>
              </table>
              <div className="pi-mobile-list">{filtered.map((item) => <MobileKeyCard key={`${item.applicationKey}:${item.keyId}`} item={item} i18n={i18n} onOpen={(trigger) => openDetails(item, trigger)} />)}</div>
            </>
          ) : null}
        </div>

        {loadState === "ready" ? (
          <PaginationBar
            page={pageIndex + 1}
            pageSize={pageSize}
            itemCount={filtered.length}
            hasPrevious={pageIndex > 0}
            hasNext={Boolean(nextCursor)}
            i18n={i18n}
            onPrevious={goPrevious}
            onNext={goNext}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCursorHistory([undefined]);
              setPageIndex(0);
              setSelected(undefined);
            }}
          />
        ) : null}
      </section>

      <RotateDialog
        open={rotateOpen}
        onOpenChange={changeRotateOpen}
        sources={activeSources}
        preferred={preferredSource}
        client={client}
        i18n={i18n}
        onCreated={(value) => {
          setRotateOpen(false);
          setPreferredSource(undefined);
          setSelected(value);
          setNotice(i18n.text("rotateSuccess"));
          void load(cursorHistory[pageIndex]);
        }}
      />
      <KeyDrawer
        item={selected}
        open={Boolean(selected)}
        onOpenChange={(open) => { if (!open) closeDetails(); }}
        onRotate={(item) => { setSelected(undefined); openRotate(item); }}
        onRevoke={openRevoke}
        mayCreate={mayCreate}
        mayRevoke={mayRevoke}
        i18n={i18n}
      />
      <RevokeDialog
        target={revokeTarget}
        onOpenChange={(open) => { if (!open) closeRevoke(); }}
        client={client}
        i18n={i18n}
        onRevoked={() => {
          setRevokeTarget(undefined);
          setNotice(i18n.text("revokeSuccess"));
          restoreFocus(revokeReturnFocus.current, primaryAction.current);
          void load(cursorHistory[pageIndex]);
        }}
      />
    </main>
  );
}

function RotateDialog({ open, onOpenChange, sources, preferred, client, i18n, onCreated }: {
  open: boolean;
  onOpenChange(open: boolean): void;
  sources: WorkloadKey[];
  preferred?: WorkloadKey;
  client: WorkloadKeyProjectClient;
  i18n: Translator;
  onCreated(value: WorkloadKey): void;
}) {
  const emptyValues: RotateValues = { sourceKeyId: "", newKeyId: "", publicKey: "", expiresAt: "", reason: "" };
  const [values, setValues] = useState<RotateValues>(emptyValues);
  const [errors, setErrors] = useState<RotateErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    if (!open) return;
    const source = preferred && sources.some((item) => sameKey(item, preferred)) ? preferred : undefined;
    setValues({ ...emptyValues, sourceKeyId: source ? keyReference(source) : "" });
    setErrors({});
    setFailure(undefined);
    setIdempotencyKey(operationKey("rotate"));
  }, [open]);

  const source = sources.find((item) => keyReference(item) === values.sourceKeyId);
  const update = (field: keyof RotateValues, value: string) => setValues((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: RotateErrors = {};
    if (!source || !isUsableSource(source)) nextErrors.sourceKeyId = i18n.text("sourceUnavailable");
    if (!values.newKeyId.trim()) nextErrors.newKeyId = i18n.text("fieldRequired");
    else if (!validIdentifier(values.newKeyId)) nextErrors.newKeyId = i18n.text("invalidIdentifier");
    else if (source && values.newKeyId.trim() === source.keyId) nextErrors.newKeyId = i18n.text("sameKeyId");
    const publicKeyError = validatePublicKey(values.publicKey);
    if (publicKeyError === "required") nextErrors.publicKey = i18n.text("fieldRequired");
    else if (publicKeyError === "private") nextErrors.publicKey = i18n.text("privateKeyRejected");
    else if (publicKeyError === "invalid") nextErrors.publicKey = i18n.text("invalidPublicKey");
    const expiry = futureMillis(values.expiresAt);
    if (Number.isNaN(expiry)) nextErrors.expiresAt = i18n.text("invalidExpiry");
    if (!validReason(values.reason)) nextErrors.reason = i18n.text("invalidReason");
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || !source) return;
    setSubmitting(true);
    setFailure(undefined);
    const input: RotateWorkloadKeyInput = {
      applicationKey: source.applicationKey,
      sourceKeyId: source.keyId,
      keyId: values.newKeyId.trim(),
      publicKey: values.publicKey.trim(),
      reason: values.reason.trim(),
      idempotencyKey,
      ...(expiry === undefined ? {} : { expiresAtMillis: expiry }),
    };
    try {
      onCreated(await client.rotate(input));
    } catch (error) {
      setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!submitting) onOpenChange(next); }}>
      <DialogContent editor="create" title={i18n.text("rotateTitle")} description={i18n.text("rotateDescription")} closeLabel={i18n.text("close")}>
        <form className="pi-form pi-dialog-editor-form" onSubmit={submit}>
          <div className="pi-dialog-scroll" data-product-list-editor-scroll>
          {failure ? <InlineFailure failure={failure} i18n={i18n} /> : null}
          <Field label={i18n.text("sourceKey")} help={i18n.text("sourceKeyHelp")} error={errors.sourceKeyId} htmlFor="pi-source-key">
            <praxis-choice config={{ inputId: "pi-source-key", label: i18n.text("sourceKey"), value: values.sourceKeyId, options: sources.map(item => ({ value: keyReference(item), label: item.applicationKey + " · " + item.keyId })), onPick: id => update("sourceKeyId", id) }} />
          </Field>
          <Field label={i18n.text("newKeyId")} help={i18n.text("newKeyIdHelp")} error={errors.newKeyId} htmlFor="pi-new-key-id">
            <Input id="pi-new-key-id" value={values.newKeyId} onChange={(event) => update("newKeyId", event.target.value)} autoComplete="off" spellCheck={false} aria-invalid={Boolean(errors.newKeyId)} />
          </Field>
          <Field label={i18n.text("publicKey")} help={i18n.text("publicKeyHelp")} error={errors.publicKey} htmlFor="pi-public-key">
            <Textarea id="pi-public-key" className="pi-code-input" value={values.publicKey} onChange={(event) => update("publicKey", event.target.value)} autoComplete="off" spellCheck={false} rows={3} aria-invalid={Boolean(errors.publicKey)} />
          </Field>
          <Field label={i18n.text("optionalExpiry")} error={errors.expiresAt} htmlFor="pi-expiry">
            <Input id="pi-expiry" type="datetime-local" value={values.expiresAt} onChange={(event) => update("expiresAt", event.target.value)} aria-invalid={Boolean(errors.expiresAt)} />
          </Field>
          <Field label={i18n.text("operationReason")} error={errors.reason} htmlFor="pi-rotate-reason">
            <Textarea id="pi-rotate-reason" value={values.reason} onChange={(event) => update("reason", event.target.value)} placeholder={i18n.text("rotateReasonPlaceholder")} rows={3} maxLength={512} aria-invalid={Boolean(errors.reason)} />
          </Field>
          </div>
          <div className="pi-dialog-actions" data-product-list-editor-actions>
            <Button type="button" onClick={() => onOpenChange(false)} disabled={submitting} data-product-list-editor-cancel>{i18n.text("cancel")}</Button>
            <Button type="submit" variant="primary" disabled={submitting} data-product-list-editor-submit>{submitting ? i18n.text("registering") : i18n.text("registerKey")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function KeyDrawer({ item, open, onOpenChange, onRotate, onRevoke, mayCreate, mayRevoke, i18n }: {
  item?: WorkloadKey;
  open: boolean;
  onOpenChange(open: boolean): void;
  onRotate(item: WorkloadKey): void;
  onRevoke(item: WorkloadKey): void;
  mayCreate: boolean;
  mayRevoke: boolean;
  i18n: Translator;
}) {
  if (!item) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent kind="drawer" title={i18n.text("details")} description={`${item.applicationKey} · ${item.keyId}`} closeLabel={i18n.text("close")}>
        <div className="pi-drawer-body">
          <StatusBadge item={item} i18n={i18n} />
          <Definition label={i18n.text("application")} value={item.applicationKey} code />
          <Definition label={i18n.text("keyId")} value={item.keyId} code />
          <Definition label={i18n.text("subject")} value={item.subjectId} code />
          <Definition label={i18n.text("fingerprint")} value={item.publicKeyThumbprint} code />
          <Definition label={i18n.text("authorizationRevision")} value={item.authorizationRevision} code />
          <Definition label={i18n.text("created")} value={i18n.date(item.createdAtMillis)} />
          <Definition label={i18n.text("updated")} value={i18n.date(item.updatedAtMillis)} />
          <Definition label={i18n.text("expires")} value={item.expiresAtMillis ? i18n.date(item.expiresAtMillis) : i18n.text("never")} />
          <div className="pi-permissions">
            <h3>{i18n.text("permissions")}</h3>
            {item.permissions.map((permission, index) => (
              <div className="pi-permission" key={`${permission.audience}:${permission.grant.resource}:${permission.grant.action}:${index}`}>
                <span>{i18n.text("permissionAudience")}</span><code>{permission.audience}</code>
                <span>{i18n.text("permissionGrant")}</span><code>{permission.grant.resource}:{permission.grant.action}</code>
              </div>
            ))}
          </div>
        </div>
        <div className="pi-drawer-actions">
          <Button disabled={!mayCreate || !isUsableSource(item)} onClick={() => onRotate(item)}>{i18n.text("rotateFrom")}</Button>
          <Button variant="danger" disabled={!mayRevoke || item.status !== "active"} onClick={() => onRevoke(item)}>{i18n.text("revoke")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function RevokeDialog({ target, onOpenChange, client, i18n, onRevoked }: {
  target?: WorkloadKey;
  onOpenChange(open: boolean): void;
  client: WorkloadKeyProjectClient;
  i18n: Translator;
  onRevoked(): void;
}) {
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [failure, setFailure] = useState<ApiFailure>();
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    if (!target) return;
    setReason("");
    setReasonError("");
    setFailure(undefined);
    setIdempotencyKey(operationKey("revoke"));
  }, [target]);

  if (!target) return null;
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validReason(reason)) {
      setReasonError(i18n.text("invalidReason"));
      return;
    }
    setReasonError("");
    setFailure(undefined);
    setSubmitting(true);
    const input: RevokeWorkloadKeyInput = {
      applicationKey: target.applicationKey,
      keyId: target.keyId,
      reason: reason.trim(),
      idempotencyKey,
      expectedRevision: target.revision,
    };
    try {
      await client.revoke(input);
      onRevoked();
    } catch (error) {
      setFailure(error instanceof ApiFailure ? error : new ApiFailure(0, "network_error"));
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <AlertDialog open={Boolean(target)} onOpenChange={(open) => { if (!submitting) onOpenChange(open); }}>
      <AlertDialogContent title={i18n.text("revokeTitle")} description={i18n.text("revokeDescription")}>
        <div className="pi-impact-key">
          <code>{target.applicationKey}</code><span>/</span><code>{target.keyId}</code>
          <small>{target.publicKeyThumbprint}</small>
        </div>
        <form className="pi-form" onSubmit={submit}>
          {failure ? <InlineFailure failure={failure} i18n={i18n} /> : null}
          <Field label={i18n.text("operationReason")} error={reasonError} htmlFor="pi-revoke-reason">
            <Textarea id="pi-revoke-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder={i18n.text("revokeReasonPlaceholder")} rows={3} maxLength={512} aria-invalid={Boolean(reasonError)} />
          </Field>
          <div className="pi-dialog-actions">
            <AlertDialogCancel asChild><Button type="button" disabled={submitting}>{i18n.text("cancel")}</Button></AlertDialogCancel>
            <Button type="submit" variant="danger" disabled={submitting}>{submitting ? i18n.text("revoking") : i18n.text("confirmRevoke")}</Button>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function InlineFailure({ failure, i18n }: { failure: ApiFailure; i18n: Translator }) {
  return <div className="pi-inline-error" role="alert"><AlertTriangle aria-hidden="true" size={17} />{failureMessage(failure, i18n)}</div>;
}

function failureMessage(failure: ApiFailure | undefined, i18n: Translator): string {
  if (!failure) return i18n.text("genericError");
  if (failure.status === 401) return i18n.text("sessionExpired");
  if (failure.status === 403) return i18n.text("forbidden");
  if (failure.status === 404) return i18n.text("notFound");
  if (failure.status === 409) return i18n.text("conflict");
  return i18n.text("genericError");
}

function StatePanel({ kind, title, body, action }: { kind: "loading" | "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className={`pi-state pi-state--${kind}`}>
      {kind === "loading" ? <span className="pi-spinner" aria-hidden="true" /> : kind === "error" ? <AlertTriangle aria-hidden="true" size={22} /> : <KeyRound aria-hidden="true" size={22} />}
      <strong>{title}</strong>
      {body ? <p>{body}</p> : null}
      {action}
    </div>
  );
}

function StatusBadge({ item, i18n }: { item: WorkloadKey; i18n: Translator }) {
  const status = displayStatus(item);
  return <Badge tone={status === "active" ? "success" : status === "expired" ? "warning" : "danger"}>{i18n.text(status)}</Badge>;
}

function Definition({ label, value, code = false }: { label: string; value: string; code?: boolean }) {
  return <div className="pi-definition"><span className="pi-definition-label">{label}</span><span className={code ? "pi-code" : undefined}>{value}</span></div>;
}

function MobileKeyCard({ item, i18n, onOpen }: { item: WorkloadKey; i18n: Translator; onOpen(trigger: HTMLButtonElement): void }) {
  return (
    <Button unstyled className="pi-mobile-card" onClick={(event) => onOpen(event.currentTarget)}>
      <span><code>{item.applicationKey}</code><StatusBadge item={item} i18n={i18n} /></span>
      <strong>{item.keyId}</strong>
      <small>{i18n.text("fingerprint")}: {compact(item.publicKeyThumbprint)}</small>
    </Button>
  );
}

function textColumn(key: "applicationKey" | "keyId" | "subjectId", title: string): ColumnDef<WorkloadKey> {
  return { accessorKey: key, header: title, cell: ({ getValue }) => <code className="pi-code">{String(getValue())}</code> };
}

function columnHeader(id: string, i18n: Translator): string {
  const keys: Record<string, Parameters<Translator["text"]>[0]> = {
    applicationKey: "application", keyId: "keyId", subjectId: "subject", status: "status", publicKeyThumbprint: "fingerprint", expires: "expires",
  };
  return keys[id] ? i18n.text(keys[id]) : id;
}

function compact(value: string): string {
  return value.length <= 18 ? value : `${value.slice(0, 9)}…${value.slice(-7)}`;
}

function displayStatus(item: WorkloadKey): DisplayStatus {
  if (item.status === "revoked") return "revoked";
  return item.expiresAtMillis !== undefined && item.expiresAtMillis <= Date.now() ? "expired" : "active";
}

function isUsableSource(item: WorkloadKey): boolean {
  return item.status === "active" && (item.expiresAtMillis === undefined || item.expiresAtMillis > Date.now());
}

function keyReference(item: WorkloadKey): string {
  return `${item.applicationKey}\u0000${item.keyId}`;
}

function sameKey(left: WorkloadKey, right: WorkloadKey): boolean {
  return left.applicationKey === right.applicationKey && left.keyId === right.keyId;
}

function restoreFocus(preferred: HTMLElement | null, fallback: HTMLElement | null): void {
  setTimeout(() => {
    const target = preferred?.isConnected ? preferred : fallback?.isConnected ? fallback : undefined;
    target?.focus();
  }, 0);
}
