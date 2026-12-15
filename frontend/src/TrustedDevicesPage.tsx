import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, Laptop, Plus, RefreshCw, ShieldCheck, ShieldX } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, Badge, Button, DEFAULT_PAGE_SIZE, Dialog, DialogContent, PaginationBar, RowActions, type PageSizeOption, type RowAction } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import { ApiFailure, trustedDeviceClient, trustedDevicePermissions, type TrustedDevice } from "./project-client";
import { commitTrustedDeviceKey, deleteTrustedDeviceKey, discardPendingTrustedDeviceKey, prepareTrustedDeviceKey, reconcileTrustedDeviceKeys } from "./trusted-device-key-store";

type LoadState = "loading" | "ready" | "denied" | "error";

export function TrustedDevicesPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => trustedDeviceClient(host), [host]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [devices, setDevices] = useState<TrustedDevice[]>([]);
  const [localDeviceIds, setLocalDeviceIds] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<TrustedDevice>();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<TrustedDevice>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const [localFailure, setLocalFailure] = useState(false);
  const [notice, setNotice] = useState<string>();
  const sequence = useRef(0);
  const mayRead = host.hasCapability(trustedDevicePermissions.read);
  const mayRegister = host.hasCapability(trustedDevicePermissions.register);
  const mayRevoke = host.hasCapability(trustedDevicePermissions.revoke);

  const load = useCallback(async () => {
    const current = ++sequence.current;
    setFailure(undefined);
    setLoadState("loading");
    if (!mayRead) { setLoadState("denied"); return; }
    try {
      const items = await client.list();
      if (current !== sequence.current) return;
      setDevices(items);
      setLoadState("ready");
      try {
        const local = await reconcileTrustedDeviceKeys(items);
        if (current !== sequence.current) return;
        setLocalDeviceIds(new Set(local.map((item) => item.deviceId)));
        setLocalFailure(false);
      } catch {
        if (current !== sequence.current) return;
        setLocalDeviceIds(new Set());
        setLocalFailure(true);
      }
    } catch (cause) {
      if (current !== sequence.current) return;
      const error = asFailure(cause);
      setFailure(error);
      setLoadState(error.status === 403 ? "denied" : "error");
    }
  }, [client, mayRead]);

  useEffect(() => { void load(); return () => { sequence.current += 1; }; }, [load]);

  const register = async () => {
    setBusy(true); setFailure(undefined); setLocalFailure(false);
    let pendingId = "";
    let assuranceReceipt = "";
    try {
      const pending = await prepareTrustedDeviceKey();
      pendingId = pending.pendingId;
      setRegisterOpen(false);
      try {
        assuranceReceipt = await host.requestActionAssurance();
      } catch (cause) {
        await discardPendingTrustedDeviceKey(pendingId).catch(() => undefined);
        throw cause;
      }
      const device = await client.register({ platform: browserPlatform(), publicKey: pending.publicKey, assuranceReceipt });
      assuranceReceipt = "";
      await commitTrustedDeviceKey(pendingId, device.deviceId);
      pendingId = "";
      setRegisterOpen(false);
      setNotice(i18n.text("trustedRegisterSuccess"));
      await load();
    } catch (cause) {
      assuranceReceipt = "";
      const error = asFailure(cause);
      if (error.status === 0 && cause instanceof Error && cause.message.startsWith("trusted_device_key_")) setLocalFailure(true);
      else setFailure(error);
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (target: TrustedDevice) => {
    setRevokeTarget(undefined);
    setBusy(true); setFailure(undefined);
    let assuranceReceipt = "";
    try {
      assuranceReceipt = await host.requestActionAssurance();
      const revoked = await client.revoke({ deviceId: target.deviceId, expectedVersion: target.version, assuranceReceipt });
      assuranceReceipt = "";
      try { await deleteTrustedDeviceKey(revoked.deviceId); } catch { setLocalFailure(true); }
      setSelected(undefined);
      setNotice(i18n.text("trustedRevokeSuccess"));
      await load();
    } catch (cause) {
      assuranceReceipt = "";
      setFailure(asFailure(cause));
    } finally {
      setBusy(false);
    }
  };

  const trustedCount = devices.filter((item) => item.status === "trusted").length;
  const currentBrowserRegistered = devices.some((item) => item.status === "trusted" && localDeviceIds.has(item.deviceId));
  const openDevice = useCallback((device: TrustedDevice) => setSelected(device), []);
  const columns = useMemo<ColumnDef<TrustedDevice>[]>(() => [
    { accessorKey: "platform", header: i18n.text("trustedPlatform"), cell: ({ row }) => <span className="pi-device-name"><i aria-hidden="true"><Laptop size={16} /></i><strong>{row.original.platform}</strong></span> },
    { id: "browser", header: i18n.text("trustedBrowser"), cell: ({ row }) => localDeviceIds.has(row.original.deviceId) ? <Badge tone="neutral">{i18n.text("trustedThisBrowser")}</Badge> : "—" },
    { accessorKey: "keyFingerprint", header: i18n.text("fingerprint"), cell: ({ getValue }) => <code className="pi-code pi-device-fingerprint">{compact(String(getValue()))}</code> },
    { accessorKey: "trustedAtMillis", header: i18n.text("trustedSince"), cell: ({ getValue }) => i18n.date(Number(getValue())) },
    { accessorKey: "status", header: i18n.text("status"), cell: ({ row }) => <Badge tone={row.original.status === "trusted" ? "success" : "danger"}>{i18n.text(row.original.status === "trusted" ? "trustedStatus" : "revoked")}</Badge> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const device = row.original;
        const actions: RowAction[] = [
        ];
        if (device.status === "trusted" && mayRevoke) {
          actions.push({
            key: "revoke",
            label: i18n.text("rowActionRevoke"),
            danger: true,
            disabled: busy,
            onSelect: () => setRevokeTarget(device),
          });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [busy, i18n, localDeviceIds, mayRevoke, openDevice]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(devices.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageDevices = useMemo(() => devices.slice((safePage - 1) * pageSize, safePage * pageSize), [devices, safePage, pageSize]);
  const table = useReactTable({ data: pageDevices, columns, getCoreRowModel: getCoreRowModel() });

  return <main className="pi-page pi-trusted-page" lang={i18n.locale}>
    <header className="pi-page-header"><PageIntro title={i18n.text("trustedDevicesTitle")} description={i18n.text("trustedDevicesDescription")}
          help={i18n.text("trustedAuthorityTitle")} scope={i18n.text("trustedPrivateKeyLocal")}>
          <p>{i18n.text("trustedAuthorityBody")}</p>
        </PageIntro><Button variant="primary" disabled={!mayRegister || currentBrowserRegistered || busy} title={!mayRegister ? i18n.text("permissionDeniedAction") : currentBrowserRegistered ? i18n.text("trustedAlreadyRegistered") : undefined} onClick={() => setRegisterOpen(true)}><Plus size={17} />{i18n.text("trustedRegisterBrowser")}</Button></header>
    {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 size={18} /><span>{notice}</span><Button variant="ghost" aria-label={i18n.text("close")} onClick={() => setNotice(undefined)}>×</Button></div> : null}
    {localFailure ? <div className="pi-inline-error" role="alert"><AlertTriangle size={17} />{i18n.text("trustedLocalStoreError")}</div> : null}
    {failure && loadState === "ready" ? <div className="pi-inline-error" role="alert"><AlertTriangle size={17} />{trustedFailure(failure, i18n)}</div> : null}
    {loadState === "ready" && <section className="pi-device-summary" aria-label={i18n.text("trustedSummary")}><div><span>{i18n.text("trustedActiveCount")}</span><strong>{trustedCount}</strong></div><div><span>{i18n.text("trustedRevokedCount")}</span><strong>{devices.length - trustedCount}</strong></div><div><span>{i18n.text("trustedCurrentBrowser")}</span><strong>{currentBrowserRegistered ? i18n.text("yes") : i18n.text("no")}</strong></div></section>}
    <section className="pi-workspace" aria-label={i18n.text("trustedDevicesTitle")}>
      <div className="pi-toolbar">{loadState === "ready" && <span className="pi-current-page">{i18n.text("trustedDeviceCount", { count: devices.length })}</span>}<Button variant="ghost" onClick={() => void load()} disabled={loadState === "loading"}><RefreshCw size={16} />{i18n.text("refresh")}</Button></div>
      <div className="pi-table-region" aria-live="polite" aria-busy={loadState === "loading"}>
        {loadState === "loading" ? <DeviceState title={i18n.text("trustedLoading")} /> : null}
        {loadState === "denied" ? <DeviceState tone="error" title={i18n.text("trustedForbidden")} body={i18n.text("trustedForbiddenBody")} /> : null}
        {loadState === "error" ? <DeviceState tone="error" title={trustedFailure(failure, i18n)} action={<Button onClick={() => void load()}>{i18n.text("retry")}</Button>} /> : null}
        {loadState === "ready" && devices.length === 0 ? <DeviceState title={i18n.text("trustedEmptyTitle")} body={i18n.text("trustedEmptyBody")} action={mayRegister ? <Button variant="primary" onClick={() => setRegisterOpen(true)}>{i18n.text("trustedRegisterBrowser")}</Button> : undefined} /> : null}
        {loadState === "ready" && devices.length > 0 ? <><table className="pi-table pi-device-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.deviceId} tabIndex={0} onClick={() => setSelected((current) => (current?.deviceId === row.original.deviceId ? undefined : row.original))} onKeyDown={(event) => { if (event.key === "Enter") setSelected((current) => (current?.deviceId === row.original.deviceId ? undefined : row.original)); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-mobile-list">{pageDevices.map((device) => <Button className="pi-mobile-card pi-device-mobile-card" key={device.deviceId} onClick={() => setSelected(device)}><span><strong>{device.platform}</strong><Badge tone={device.status === "trusted" ? "success" : "danger"}>{i18n.text(device.status === "trusted" ? "trustedStatus" : "revoked")}</Badge></span><small>{compact(device.keyFingerprint)}</small>{localDeviceIds.has(device.deviceId) ? <small>{i18n.text("trustedThisBrowser")}</small> : null}</Button>)}</div></> : null}
      </div>
      {loadState === "ready" ? <PaginationBar page={safePage} pageSize={pageSize} itemCount={pageDevices.length} total={devices.length} hasPrevious={safePage > 1} hasNext={safePage < totalPages} i18n={i18n} onPrevious={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => Math.min(totalPages, p + 1))} onPageSizeChange={(next) => { setPageSize(next); setPage(1); }} /> : null}
    </section>
    <RegisterDeviceDialog open={registerOpen} busy={busy} platform={browserPlatform()} i18n={i18n} onClose={() => setRegisterOpen(false)} onRegister={register} />
    <DeviceDrawer device={selected} isLocal={selected ? localDeviceIds.has(selected.deviceId) : false} mayRevoke={mayRevoke} busy={busy} i18n={i18n} onClose={() => setSelected(undefined)} onRevoke={(device) => setRevokeTarget(device)} />
    <AlertDialog open={revokeTarget !== undefined} onOpenChange={(open) => { if (!open) setRevokeTarget(undefined); }}>{revokeTarget ? <AlertDialogContent title={i18n.text("trustedRevokeTitle")} description={i18n.text("trustedRevokeDescription", { platform: revokeTarget.platform })}><div className="pi-device-confirm"><code>{compact(revokeTarget.keyFingerprint)}</code><p>{i18n.text("trustedRevokeImpact")}</p></div><div className="pi-dialog-actions"><AlertDialogCancel asChild><Button>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="danger" disabled={busy} onClick={() => void revoke(revokeTarget)}>{i18n.text("trustedConfirmRevoke")}</Button></AlertDialogAction></div></AlertDialogContent> : null}</AlertDialog>
  </main>;
}

function RegisterDeviceDialog({ open, busy, platform, i18n, onClose, onRegister }: { open: boolean; busy: boolean; platform: string; i18n: Translator; onClose(): void; onRegister(): Promise<void> }) {
  return <Dialog open={open} onOpenChange={(value) => { if (!value && !busy) onClose(); }}>{open ? <DialogContent title={i18n.text("trustedRegisterTitle")} description={i18n.text("trustedRegisterDescription")} closeLabel={i18n.text("close")}><div className="pi-device-register"><div><span>{i18n.text("trustedPlatform")}</span><strong>{platform}</strong></div><ul><li>{i18n.text("trustedRegisterKeyNote")}</li><li>{i18n.text("trustedRegisterAssuranceNote")}</li><li>{i18n.text("trustedRegisterApprovalNote")}</li></ul></div><div className="pi-dialog-actions"><Button disabled={busy} onClick={onClose}>{i18n.text("cancel")}</Button><Button variant="primary" disabled={busy} onClick={() => void onRegister()}>{busy ? i18n.text("trustedRegistering") : i18n.text("trustedContinue")}</Button></div></DialogContent> : null}</Dialog>;
}

function DeviceDrawer({ device, isLocal, mayRevoke, busy, i18n, onClose, onRevoke }: { device?: TrustedDevice; isLocal: boolean; mayRevoke: boolean; busy: boolean; i18n: Translator; onClose(): void; onRevoke(device: TrustedDevice): void }) {
  if (!device) return <Dialog open={false}><></></Dialog>;
  return <Dialog open onOpenChange={(value) => { if (!value) onClose(); }}><DialogContent kind="drawer" title={i18n.text("trustedDetails")} description={device.platform} closeLabel={i18n.text("close")}><div className="pi-drawer-body"><div className="pi-detail-grid"><Detail label={i18n.text("trustedDeviceId")} value={device.deviceId} code /><Detail label={i18n.text("status")} value={i18n.text(device.status === "trusted" ? "trustedStatus" : "revoked")} /><Detail label={i18n.text("fingerprint")} value={device.keyFingerprint} code /><Detail label={i18n.text("authorizationRevision")} value={device.authorizationRevision} code /><Detail label={i18n.text("created")} value={i18n.date(device.createdAtMillis)} /><Detail label={i18n.text("trustedSince")} value={i18n.date(device.trustedAtMillis)} />{device.revokedAtMillis ? <Detail label={i18n.text("trustedRevokedAt")} value={i18n.date(device.revokedAtMillis)} /> : null}<Detail label={i18n.text("trustedBrowser")} value={isLocal ? i18n.text("trustedThisBrowser") : i18n.text("trustedRemoteDevice")} /></div><div className="pi-device-boundary"><ShieldCheck size={18} /><p>{i18n.text("trustedDrawerBoundary")}</p></div></div>{device.status === "trusted" ? <div className="pi-drawer-actions"><Button variant="danger" disabled={!mayRevoke || busy} title={!mayRevoke ? i18n.text("permissionDeniedAction") : undefined} onClick={() => onRevoke(device)}><ShieldX size={16} />{i18n.text("trustedRevoke")}</Button></div> : null}</DialogContent></Dialog>;
}

function Detail({ label, value, code = false }: { label: string; value: string; code?: boolean }) { return <div><span>{label}</span>{code ? <code>{value}</code> : <strong>{value}</strong>}</div>; }
function DeviceState({ tone = "empty", title, body, action }: { tone?: "empty" | "error"; title: string; body?: string; action?: React.ReactNode }) { return <div className={`pi-state pi-state--${tone}`} role={tone === "error" ? "alert" : "status"}>{tone === "error" ? <ShieldX size={26} /> : <ShieldCheck size={26} />}<strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>; }
function compact(value: string): string { return value.length <= 22 ? value : `${value.slice(0, 12)}…${value.slice(-8)}`; }
function asFailure(cause: unknown): ApiFailure { return cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error"); }
function browserPlatform(): string {
  const detected = typeof navigator === "undefined" ? "Browser" : navigator.platform.trim() || "Browser";
  return `Web · ${detected}`.replace(/[\u0000\r\n<>]/g, " ").replace(/\s+/g, " ").slice(0, 64).trim();
}
function trustedFailure(error: ApiFailure | undefined, i18n: Translator): string {
  if (!error) return i18n.text("trustedGenericError");
  if (error.status === 401) return i18n.text("memberSessionExpired");
  if (error.status === 403) return i18n.text("trustedForbidden");
  if (error.status === 404) return i18n.text("trustedNotFound");
  if (error.status === 409 || error.status === 412) return i18n.text("trustedConflict");
  if (error.status === 429) return i18n.text("trustedRateLimited");
  return i18n.text("trustedGenericError");
}
