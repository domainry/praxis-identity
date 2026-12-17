import {OAuthApps} from "./OAuthApps";
import {DirectoryPanel} from "./DirectoryPanel";
import {SsoDiagnostics} from "./SsoDiagnostics";
import {SAMLMetadataImport} from "./SAMLMetadataImport";
import { roleOptions } from "./choices";
import { PageIntro } from "./components/PageIntro";
import { type ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, Fingerprint, Globe2, KeyRound, Plus, RefreshCw, Search, X, ShieldCheck } from "lucide-react";
import React, { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, Badge, Button, Checkbox, DEFAULT_PAGE_SIZE, Dialog, DialogContent, Field, Input, PaginationBar, RowActions, Select, SelectOption, Textarea, useDialogReturnFocus, type PageSizeOption, type RowAction } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import { ApiFailure, enterpriseSSOPresets, roleClient, rolePermissions, ssoClient, ssoPermissions, type RoleSummary, type SSOEnterpriseDomain, type SSOLoginPolicy, type SSOProvider, type SSOProviderCheck, type SSOProviderInput, type SSORoleMapping } from "./project-client";

type Tab = "providers" | "domains" | "policy" | "oauth";
type LoadState = "loading" | "ready" | "denied" | "error";


export function SSOPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => ssoClient(host), [host]);
  const rolesClient = useMemo(() => roleClient(host), [host]);
  const tabs:Tab[] = ["providers","domains","policy"];
  if(host.hasCapability(ssoPermissions.setup)) tabs.push("oauth");
  const [tab, setTab] = useState<Tab>("providers");
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [failure, setFailure] = useState<ApiFailure>();
  const [providers, setProviders] = useState<SSOProvider[]>([]);
  const [domains, setDomains] = useState<SSOEnterpriseDomain[]>([]);
  const [policy, setPolicy] = useState<SSOLoginPolicy>();
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [selected, setSelected] = useState<SSOProvider>();
  const [retryCheck,refreshCheck]=useState(0);
  const [checkFailed,setCheckFailed]=useState(false);
  const [check, setCheck] = useState<SSOProviderCheck>();
  const [editing, setEditing] = useState<SSOProvider | null>();
  const [domainDialog, setDomainDialog] = useState(false);
  const [policyDialog, setPolicyDialog] = useState(false);
  const [verifyTarget, setVerifyTarget] = useState<SSOEnterpriseDomain>();
  const [notice, setNotice] = useState<string>();
  const requestSequence = useRef(0);
  const tabId = useId();
  const providerDialogFocus = useDialogReturnFocus();
  const policyDialogFocus = useDialogReturnFocus();
  const domainDialogTrigger = useRef<HTMLButtonElement>(null);

  function restoreDomainDialogFocus(event: Event) {
    const trigger = domainDialogTrigger.current;
    if (trigger?.isConnected && !trigger.disabled) {
      event.preventDefault();
      trigger.focus();
    }
  }

  function selectTab(next: Tab) {
    if (next !== "providers") setSelected(undefined);
    setTab(next);
  }

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target: number;
    switch (event.key) {
      case "ArrowLeft": target = (index - 1 + tabs.length) % tabs.length; break;
      case "ArrowRight": target = (index + 1) % tabs.length; break;
      case "Home": target = 0; break;
      case "End": target = tabs.length - 1; break;
      default: return;
    }
    const nextTab = tabs[target];
    if (!nextTab) return;
    event.preventDefault();
    selectTab(nextTab);
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[target]?.focus();
  }

  const mayReadProviders = host.hasCapability(ssoPermissions.providers);
  const maySetup = host.hasCapability(ssoPermissions.setup);
  const mayCheck = host.hasCapability(ssoPermissions.setupCheck);
  const mayReadDomains = host.hasCapability(ssoPermissions.domainsRead);
  const mayCreateDomain = host.hasCapability(ssoPermissions.domainsCreate);
  const mayVerifyDomain = host.hasCapability(ssoPermissions.domainsVerify);
  const mayReadPolicy = host.hasCapability(ssoPermissions.policyRead);
  const mayWritePolicy = host.hasCapability(ssoPermissions.policyWrite);

  const load = useCallback(async () => {
    const sequence = ++requestSequence.current;
    setLoadState("loading");
    setFailure(undefined);
    if (!mayReadProviders && !mayReadDomains && !mayReadPolicy) {
      setLoadState("denied");
      return;
    }
    try {
      const [nextProviders, nextDomains, nextPolicy, nextRoles] = await Promise.all([
        mayReadProviders ? client.providers() : Promise.resolve([]),
        mayReadDomains ? client.domains() : Promise.resolve([]),
        mayReadPolicy ? client.loginPolicy() : Promise.resolve(undefined),
        host.hasCapability(rolePermissions.search) ? roleOptions(rolesClient) : Promise.resolve([]),
      ]);
      if (requestSequence.current !== sequence) return;
      setProviders(nextProviders);
      setDomains(nextDomains);
      setPolicy(nextPolicy);
      setRoles(nextRoles.filter((role) => role.status === "active" && (role.audience === "user" || role.audience === "any")));
      setLoadState("ready");
    } catch (cause) {
      if (requestSequence.current !== sequence) return;
      const error = cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error");
      setFailure(error);
      setLoadState(error.status === 403 ? "denied" : "error");
    }
  }, [client, host, mayReadDomains, mayReadPolicy, mayReadProviders, rolesClient]);

  useEffect(() => { void load(); return () => { requestSequence.current += 1; }; }, [load]);
  useEffect(() => {
    setCheckFailed(false);
    setCheck(undefined);
    if (!selected || !mayCheck) return;
    const controller = new AbortController();
    void client.providerCheck(selected.key, controller.signal).then(value=>{if(!controller.signal.aborted)setCheck(value)}).catch(() => {if(!controller.signal.aborted)setCheckFailed(true)});
    return () => controller.abort();
  }, [client, mayCheck, selected,retryCheck]);

  const enabledProviders = providers.filter((provider) => provider.enabled).length;
  const saveProvider = async (input: SSOProviderInput) => {
    const result = await client.saveProvider(input);
    setEditing(undefined);
    setSelected(result.provider);
    setCheck(result.check);
    setNotice(i18n.text("ssoProviderSaved", { provider: result.provider.label }));
    await load();
  };
  const createDomain = async (domain: string) => {
    const created = await client.createDomain(domain);
    setDomainDialog(false);
    setNotice(i18n.text("ssoDomainCreated", { domain: created.domain }));
    await load();
  };
  const verifyDomain = async () => {
    if (!verifyTarget) return;
    try {
      const verified = await client.verifyDomain(verifyTarget.domainId, verifyTarget.revision);
      setNotice(i18n.text("ssoDomainVerified", { domain: verified.domain }));
      setVerifyTarget(undefined);
      await load();
    } catch (cause) {
      setFailure(cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error"));
      setVerifyTarget(undefined);
    }
  };
  const savePolicy = async (next: SSOLoginPolicy) => {
    const saved = await client.saveLoginPolicy(next);
    setPolicy(saved);
    setPolicyDialog(false);
    setNotice(i18n.text("ssoPolicySaved", { revision: saved.revision }));
  };

  return <main className="pi-page pi-sso-page" lang={i18n.locale}>
    <header className="pi-page-header"><PageIntro title={i18n.text("ssoTitle")} description={i18n.text("ssoDescription")}
          help={i18n.text("ssoAuthorityTitle")} scope={i18n.text("ssoTenantOnly")}>
          <p>{i18n.text("ssoAuthorityBody")}</p>
        </PageIntro><Button variant="ghost" onClick={() => void load()} disabled={loadState === "loading"}><RefreshCw size={16} />{i18n.text("refresh")}</Button></header>
    {notice ? <div className="pi-notice pi-notice--success" role="status"><CheckCircle2 size={18} /><span>{notice}</span><Button variant="ghost" onClick={() => setNotice(undefined)} aria-label={i18n.text("close")}>×</Button></div> : null}
    {failure && loadState === "ready" ? <div className="pi-inline-error" role="alert"><AlertTriangle size={17} />{ssoFailure(failure, i18n)}</div> : null}
    <div data-praxis-tabs role="tablist" aria-label={i18n.text("ssoTitle")}>
      {tabs.map((value, index) => (
        <Button key={value} id={`${tabId}-${value}`} type="button" variant="ghost" role="tab"
          aria-selected={tab === value} aria-controls={`${tabId}-panel-${value}`} tabIndex={tab === value ? 0 : -1}
          onClick={() => selectTab(value)} onKeyDown={(event) => navigateTabs(event, index)}>
          {value==="oauth" ? (host.locale==="zh-CN"?"OAuth 应用":host.locale==="ja-JP"?"OAuth アプリ":"OAuth apps") : i18n.text(value === "providers" ? "ssoTabProviders" : value === "domains" ? "ssoTabDomains" : "ssoTabPolicy")}
        </Button>
      ))}
    </div>
    {tabs.filter((value) => value !== tab).map((value) => (
      <section key={value} id={`${tabId}-panel-${value}`} role="tabpanel" aria-labelledby={`${tabId}-${value}`} hidden />
    ))}
    <section id={`${tabId}-panel-${tab}`} className="pi-workspace pi-sso-workspace" data-product-list-primary role="tabpanel" aria-labelledby={`${tabId}-${tab}`} aria-busy={loadState === "loading"}>
      {loadState === "loading" ? <StatePanel title={i18n.text("ssoLoading")} /> : null}
      {loadState === "denied" ? <StatePanel title={i18n.text("ssoForbidden")} tone="error" /> : null}
      {loadState === "error" ? <StatePanel title={ssoFailure(failure, i18n)} tone="error" action={<Button onClick={() => void load()}>{i18n.text("retry")}</Button>} /> : null}
      {loadState === "ready" && tab === "oauth" && maySetup && <OAuthApps host={host} roles={roles}/>}
      {loadState === "ready" && tab === "providers" ? <ProvidersPanel items={providers} i18n={i18n} mayRead={mayReadProviders} maySetup={maySetup} onAdd={(trigger) => { providerDialogFocus.remember(trigger); setEditing(null); }} onEdit={(provider, trigger) => { providerDialogFocus.remember(trigger); setEditing(provider); }} onSelect={setSelected} /> : null}
      {loadState === "ready" && tab === "domains" ? <DomainsPanel items={domains} i18n={i18n} mayRead={mayReadDomains} mayCreate={mayCreateDomain} mayVerify={mayVerifyDomain} onCreate={() => setDomainDialog(true)} createButtonRef={domainDialogTrigger} onVerify={setVerifyTarget} /> : null}
      {loadState === "ready" && tab === "policy" ? <PolicyPanel value={policy} i18n={i18n} mayRead={mayReadPolicy} mayWrite={mayWritePolicy} enabledProviders={enabledProviders} onEdit={(trigger) => { policyDialogFocus.remember(trigger); setPolicyDialog(true); }} /> : null}
      {loadState === "ready" && tab === "policy" && maySetup && <DirectoryPanel host={host} />}
    </section>
    <ProviderDrawer diagnostics={selected && mayCheck ? <>
    {checkFailed && <p role="alert">{host.locale==="zh-CN"?"诊断请求失败，请检查权限和网络。":"Diagnostics failed. Check access and network."}</p>}
    {check?.nextSteps.map((step,i)=><p key={i}>{step}</p>)}
    <Button onClick={()=>refreshCheck(n=>n+1)}>{host.locale==="zh-CN"?"重新诊断":"Run diagnostics"}</Button>
    <SsoDiagnostics key={selected.key} item={selected} host={host} domains={domains}/>
    </>:null} item={selected} check={check} i18n={i18n} mayEdit={maySetup} onClose={() => setSelected(undefined)} onEdit={(item) => { setSelected(undefined); setEditing(item); }} />
    <ProviderDialog client={client} open={editing !== undefined} provider={editing ?? null} roles={roles} i18n={i18n} onOpenChange={(open) => { if (!open) setEditing(undefined); }} onSave={saveProvider} onCloseAutoFocus={providerDialogFocus.restore} />
    <DomainDialog open={domainDialog} i18n={i18n} onOpenChange={setDomainDialog} onSave={createDomain} onCloseAutoFocus={restoreDomainDialogFocus} />
    <PolicyDialog open={policyDialog} value={policy} i18n={i18n} onOpenChange={setPolicyDialog} onSave={savePolicy} onCloseAutoFocus={policyDialogFocus.restore} />
    <AlertDialog open={verifyTarget !== undefined}><AlertDialogContent title={i18n.text("ssoVerifyDomainTitle")} description={i18n.text("ssoVerifyDomainDescription", { domain: verifyTarget?.domain ?? "" })}><div className="pi-dialog-actions"><AlertDialogCancel asChild><Button onClick={() => setVerifyTarget(undefined)}>{i18n.text("cancel")}</Button></AlertDialogCancel><AlertDialogAction asChild><Button variant="primary" onClick={() => void verifyDomain()}>{i18n.text("ssoVerifyNow")}</Button></AlertDialogAction></div></AlertDialogContent></AlertDialog>
  </main>;
}

function ProvidersPanel({ items, i18n, mayRead, maySetup, onAdd, onEdit, onSelect }: { items: SSOProvider[]; i18n: Translator; mayRead: boolean; maySetup: boolean; onAdd(trigger: HTMLButtonElement): void; onEdit(value: SSOProvider, trigger: HTMLElement): void; onSelect(value: SSOProvider): void }) {
  const columns = useMemo<ColumnDef<SSOProvider>[]>(() => [
    { accessorKey: "label", header: i18n.text("ssoProvider"), cell: ({ row }) => <span className="pi-provider-name"><i aria-hidden="true"><Fingerprint size={15} /></i><span><strong>{row.original.label}</strong><small>{row.original.key}</small></span></span> },
    { accessorKey: "type", header: i18n.text("ssoProtocol"), cell: ({ row }) => <Badge tone="neutral">{row.original.type.toUpperCase()}</Badge> },
    { accessorKey: "issuer", header: i18n.text("ssoIssuer"), cell: ({ getValue }) => <code className="pi-code pi-sso-url">{String(getValue() || "—")}</code> },
    { id: "jit", header: i18n.text("ssoJIT"), cell: ({ row }) => row.original.autoCreateUsers ? i18n.text("yes") : i18n.text("no") },
    { id: "status", header: i18n.text("status"), cell: ({ row }) => <Badge tone={row.original.enabled ? "success" : "warning"}>{i18n.text(row.original.enabled ? "ssoEnabled" : "ssoNeedsAttention")}</Badge> },
    {
      id: "actions",
      header: i18n.text("actions"),
      cell: ({ row }) => {
        const provider = row.original;
        const actions: RowAction[] = [];
        if (maySetup) {
          actions.push({ key: "edit", label: i18n.text("rowActionEdit"), onSelect: (trigger) => onEdit(provider, trigger) });
        }
        return <RowActions actions={actions} moreLabel={i18n.text("moreActions")} />;
      },
    },
  ], [i18n, maySetup, onEdit, onSelect]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase(i18n.locale);
    return items.filter((item) => [item.label, item.key, item.type, item.issuer]
      .some((value) => value?.toLocaleLowerCase(i18n.locale).includes(term)))
      .sort((left, right) => Number(right.enabled) - Number(left.enabled));
  }, [i18n.locale, items, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage, pageSize]);
  const table = useReactTable({ data: pageItems, columns, getCoreRowModel: getCoreRowModel() });
  if (!mayRead) return <StatePanel title={i18n.text("ssoProvidersForbidden")} tone="error" />;
  return <><div className="pi-sso-section-heading"><div className="pi-search">
      <Search size={16} aria-hidden="true" />
      <Input unstyled value={query} aria-label={i18n.text("providerSearch")} placeholder={i18n.text("providerSearch")} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
      {query && <Button unstyled type="button" aria-label={i18n.text("clearSearch")} onClick={() => { setQuery(""); setPage(1); }}><X size={15} /></Button>}
    </div><Button variant="primary" disabled={!maySetup} onClick={(event) => onAdd(event.currentTarget)}><Plus size={17} />{i18n.text("ssoAddProvider")}</Button></div>{items.length === 0 ? <StatePanel title={i18n.text("ssoProvidersEmptyTitle")} body={i18n.text("ssoProvidersEmptyBody")} /> : filtered.length === 0 ? <StatePanel title={i18n.text("providerNoMatch")} action={<Button onClick={() => { setQuery(""); setPage(1); }}>{i18n.text("clearSearch")}</Button>} /> : <><div className="pi-table-region"><table className="pi-table"><thead>{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map((row) => <tr key={row.original.key} tabIndex={0} onClick={() => onSelect(row.original)} onKeyDown={(event) => { if (event.key === "Enter") onSelect(row.original); }}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table><div className="pi-mobile-list">{pageItems.map((item) => <Button variant="ghost" className="pi-mobile-card" key={item.key} onClick={() => onSelect(item)}><span><strong>{item.label}</strong><Badge tone={item.enabled ? "success" : "warning"}>{i18n.text(item.enabled ? "ssoEnabled" : "ssoNeedsAttention")}</Badge></span><small>{item.type.toUpperCase()} · {item.key}</small><small>{item.issuer}</small></Button>)}</div></div><PaginationBar page={safePage} pageSize={pageSize} itemCount={pageItems.length} total={filtered.length} hasPrevious={safePage > 1} hasNext={safePage < totalPages} i18n={i18n} onPrevious={() => setPage((p) => Math.max(1, p - 1))} onNext={() => setPage((p) => Math.min(totalPages, p + 1))} onPageSizeChange={(next) => { setPageSize(next); setPage(1); }} /></>}</>;
}

function DomainsPanel({ items, i18n, mayRead, mayCreate, mayVerify, onCreate, onVerify, createButtonRef }: { items: SSOEnterpriseDomain[]; i18n: Translator; mayRead: boolean; mayCreate: boolean; mayVerify: boolean; onCreate(): void; onVerify(value: SSOEnterpriseDomain): void; createButtonRef: React.Ref<HTMLButtonElement> }) {
  if (!mayRead) return <StatePanel title={i18n.text("ssoDomainsForbidden")} tone="error" />;
  return <><div className="pi-sso-section-heading"><span className="praxis-title"><h2>{i18n.text("ssoTabDomains")}</h2><praxis-tip label={i18n.text("ssoTabDomains")} text={i18n.text("ssoDomainsHelp")} /></span><Button ref={createButtonRef} variant="primary" disabled={!mayCreate} onClick={onCreate}><Plus size={17} />{i18n.text("ssoAddDomain")}</Button></div>{items.length === 0 ? <StatePanel title={i18n.text("ssoDomainsEmptyTitle")} body={i18n.text("ssoDomainsEmptyBody")} /> : <div className="pi-domain-grid">{items.map((item) => <article className="pi-domain-card" key={item.domainId}><header><span><Globe2 size={17} /><strong>{item.domain}</strong></span><Badge tone={item.status === "verified" ? "success" : item.status === "expired" ? "danger" : "warning"}>{i18n.text(item.status === "verified" ? "ssoDomainVerifiedStatus" : item.status === "expired" ? "expired" : "ssoDomainPending")}</Badge></header><dl><div><dt>{i18n.text("ssoDNSName")}</dt><dd><code>{item.dnsRecordName}</code></dd></div><div><dt>{i18n.text("ssoDNSValue")}</dt><dd><code>{item.dnsRecordValue}</code></dd></div><div><dt>{i18n.text("updated")}</dt><dd>{formatDate(item.updatedAt, i18n)}</dd></div></dl>{item.status !== "verified" && mayVerify ? <Button onClick={() => onVerify(item)}>{i18n.text("ssoVerifyNow")}</Button> : null}</article>)}</div>}</>;
}

function PolicyPanel({ value, i18n, mayRead, mayWrite, enabledProviders, onEdit }: { value?: SSOLoginPolicy; i18n: Translator; mayRead: boolean; mayWrite: boolean; enabledProviders: number; onEdit(trigger: HTMLButtonElement): void }) {
  if (!mayRead || !value) return <StatePanel title={i18n.text("ssoPolicyForbidden")} tone="error" />;
  return <><div className="pi-sso-section-heading"><span className="praxis-title"><h2>{i18n.text("ssoTabPolicy")}</h2><praxis-tip label={i18n.text("ssoTabPolicy")} text={i18n.text("ssoPolicyHelp")} /></span><Button variant="primary" disabled={!mayWrite} onClick={(event) => onEdit(event.currentTarget)}>{i18n.text("ssoEditPolicy")}</Button></div><div className="pi-policy-summary"><article><KeyRound size={19} /><div><span className="praxis-title"><span>{i18n.text("ssoLocalPassword")}</span><praxis-tip label={i18n.text("ssoLocalPassword")} text={i18n.text("ssoLocalPasswordHelp")} /></span><strong>{i18n.text(value.localPasswordEnabled ? "ssoAllowed" : "ssoBlocked")}</strong></div></article><article><ShieldCheck size={19} /><div><span className="praxis-title"><span>{i18n.text("ssoMFAWhenEnrolled")}</span><praxis-tip label={i18n.text("ssoMFAWhenEnrolled")} text={i18n.text("ssoMFAHelp")} /></span><strong>{i18n.text(value.requireMFAWhenEnrolled ? "ssoRequired" : "ssoOptional")}</strong></div></article><article><Fingerprint size={19} /><div><span>{i18n.text("ssoEnabledProviders")}</span><strong>{enabledProviders}</strong><small>{i18n.text("ssoRevision", { revision: value.revision })}</small></div></article></div></>;
}

function ProviderDrawer({ diagnostics,item, check, i18n, mayEdit, onClose, onEdit }: { diagnostics:React.ReactNode; item?: SSOProvider; check?: SSOProviderCheck; i18n: Translator; mayEdit: boolean; onClose(): void; onEdit(value: SSOProvider): void }) {
  return <Dialog open={item !== undefined} onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent kind="drawer" title={item?.label ?? ""} description={item?.key} closeLabel={i18n.text("close")}><div className="pi-sso-drawer"><div className="pi-detail-grid"><Detail label={i18n.text("ssoProtocol")} value={item?.type.toUpperCase()} /><Detail label={i18n.text("status")} value={i18n.text(item?.enabled ? "ssoEnabled" : "ssoNeedsAttention")} /><Detail label={i18n.text("ssoIssuer")} value={item?.issuer} code /><Detail label={i18n.text("ssoClientID")} value={item?.clientID} code /><Detail label={i18n.text("ssoClientSecret")} value={i18n.text(item?.secretConfigured ? "ssoConfiguredSecret" : "ssoNoSecret")} /><Detail label={i18n.text("ssoCallbackURL")} value={item?.redirectURL} code /><Detail label={i18n.text("ssoDefaultRole")} value={item?.defaultRoleKey || i18n.text("ssoNoDefaultRole")} /></div><section className="pi-detail-section"><h3>{i18n.text("ssoCheckStatus")}</h3>{check ? <><Badge tone={check.enabled ? "success" : "warning"}>{setupStatus(check.status, i18n)}</Badge><ul className="pi-check-list">{check.checks.map((value) => <li key={value.key} data-ok={value.ok}>{value.ok ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}{value.label}</li>)}</ul></> : <p className="pi-muted">{i18n.text("ssoCheckUnavailable")}</p>}</section>{diagnostics}<section className="pi-detail-section"><h3>{i18n.text("ssoClaimMappings")}</h3>{item?.roleMappings.length ? <div className="pi-mapping-list">{item.roleMappings.map((mapping, index) => <code key={`${mapping.claim}-${index}`}>{mapping.claim} = {mapping.match} → {mapping.roleKey}</code>)}</div> : <p className="pi-muted">{i18n.text("ssoNoMappings")}</p>}</section><div className="pi-dialog-actions"><Button variant="primary" disabled={!item || !mayEdit} onClick={() => item && onEdit(item)}>{i18n.text("ssoEditProvider")}</Button></div></div></DialogContent></Dialog>;
}

function ProviderDialog({ client, open, provider, roles, i18n, onOpenChange, onSave, onCloseAutoFocus }: { client: ReturnType<typeof ssoClient>; open: boolean; provider: SSOProvider | null; roles: RoleSummary[]; i18n: Translator; onOpenChange(value: boolean): void; onSave(value: SSOProviderInput): Promise<void>; onCloseAutoFocus(event: Event): void }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<SSOProviderDraft>(() => providerDraft(provider));
  const redirectURL = providerCallbackURL(draft.key);
  const [secret, setSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [discoverNote, setDiscoverNote] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (open) { setStep(0); setDraft(providerDraft(provider)); setSecret(""); setError(""); setDiscoverNote(""); } else { setSecret(""); } }, [open, provider]);
  const discovery = useRef<AbortController | null>(null);
  useEffect(() => {
    setDiscovering(false);
    return () => discovery.current?.abort();
  }, [open, provider, step, draft.type, draft.issuer]);
  const discoverOIDC = async () => {
    const issuer = draft.issuer.trim();
    if (!issuer.startsWith("https://")) { setDiscoverNote("请先填写 https:// 开头的签发方 (Issuer) 地址"); return; }
    const controller = new AbortController();
    discovery.current = controller;
    setDiscovering(true); setDiscoverNote("");
    try {
      const endpoints = await client.discover(issuer, controller.signal);
      if (controller.signal.aborted) return;
      setDraft(cur => ({...cur, ...endpoints}));
      setDiscoverNote("已自动填充 OIDC 端点配置");
    } catch (err) {
      if (!controller.signal.aborted) setDiscoverNote(err instanceof ApiFailure && err.status === 422
        ? "返回的签发方与输入不一致，已保留原配置，请核对地址。"
        : "自动发现失败，已保留原配置，可手动填写端点。");
    } finally {
      if (!controller.signal.aborted) setDiscovering(false);
    }
  };
  const next = () => { const failure = validateProviderStep(draft, secret, provider !== null, step); if (failure) { setError(i18n.text(failure)); return; } setError(""); setStep((value) => Math.min(2, value + 1)); };
  const submit = async (event: FormEvent) => { event.preventDefault(); const failure = validateProviderStep(draft, secret, provider !== null, 2); if (failure) { setError(i18n.text(failure)); return; } setSaving(true); setError(""); try { await onSave({ ...draft, redirectURL, ...(secret ? { secret } : {}) }); setSecret(""); } catch (cause) { setError(ssoFailure(cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error"), i18n)); } finally { setSaving(false); } };
  const showStepError = Boolean(error);
  const badKey = showStepError && !providerKeyPattern.test(draft.key);
  const badLabel = showStepError && !plain(draft.label, 1, 120);
  const badIssuer = showStepError && !validProviderEndpoint(draft.issuer, draft.type);
  const badAuthURL = showStepError && !validProviderEndpoint(draft.authorizationURL, draft.type);
  const badTokenURL = showStepError && draft.type === "oidc" && !validHTTPS(draft.tokenURL ?? "");
  const badUserInfoURL = showStepError && draft.type === "oidc" && Boolean(draft.userInfoURL) && !validHTTPS(draft.userInfoURL ?? "");
  const badClientID = showStepError && !plain(draft.clientID, 1, 512);
  const badSecret = showStepError && provider === null && !secret;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent kind="wide" editor={provider ? "edit" : "create"} title={i18n.text(provider ? "ssoEditProviderTitle" : "ssoAddProviderTitle")} description={i18n.text("ssoDialogDescription")} closeLabel={i18n.text("close")} onCloseAutoFocus={onCloseAutoFocus}><div className="pi-stepper">{(["ssoStepIdentity", "ssoStepConnection", "ssoStepAccess"] as const).map((key, index) => <span key={key} data-active={index === step} data-complete={index < step}><i>{index + 1}</i>{i18n.text(key)}</span>)}</div><form className="pi-form pi-dialog-editor-form" noValidate onSubmit={(event) => void submit(event)}><div className="pi-dialog-scroll" data-product-list-editor-scroll>{step === 0 ? <div className="pi-form-grid">{provider === null ? <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "4px" }}>{enterpriseSSOPresets.map((preset) => <Button key={preset.key} type="button" onClick={() => setDraft({ ...draft, key: preset.key, label: preset.label, type: preset.type, issuer: preset.issuer, authorizationURL: preset.authorizationURL, tokenURL: preset.tokenURL, userInfoURL: preset.userInfoURL, scope: preset.scope })}>{preset.label}</Button>)}</div> : null}<Field label={i18n.text("ssoProviderKey")} help={i18n.text("ssoProviderKeyHelp")} htmlFor="sso-key"><Input id="sso-key" disabled={provider !== null} aria-invalid={badKey || undefined} value={draft.key} onChange={(event) => setDraft({ ...draft, key: event.target.value.toLowerCase() })} /></Field><Field label={i18n.text("ssoProviderName")} htmlFor="sso-label"><Input id="sso-label" aria-invalid={badLabel || undefined} value={draft.label} onChange={(event) => setDraft({ ...draft, label: event.target.value })} /></Field><Field label={i18n.text("ssoProtocol")} htmlFor="sso-type"><Select id="sso-type" disabled={provider !== null} value={draft.type} onChange={(event) => {setSecret("");setDiscoverNote("");setDraft({ ...draft, issuer:"",authorizationURL:"",tokenURL:"",userInfoURL:"",clientID:"", type: event.target.value as SSOProviderInput["type"] })}}><SelectOption value="oidc">OIDC</SelectOption><SelectOption value="saml">SAML 2.0</SelectOption><SelectOption value="ldap">LDAP</SelectOption></Select></Field></div> : null}{step === 1 ? <div className="pi-form-grid">{draft.type === "saml" ? <SAMLMetadataImport client={client} apply={(issuer,authorizationURL,pem)=>{setDraft(cur=>({...cur,issuer,authorizationURL}));setSecret(pem);setError("");setDiscoverNote("已填入 IdP EntityID、登录地址和签名证书。请确认 SP EntityID 后保存。")}}/> : null}<Field label={draft.type==="saml"?"IdP EntityID":i18n.text("ssoIssuer")} htmlFor="sso-issuer"><div style={{ display: "flex", gap: "6px" }}><Input id="sso-issuer" type="url" aria-invalid={badIssuer || undefined} value={draft.issuer} onChange={(event) => { setDiscoverNote(""); setDraft({ ...draft, issuer: event.target.value }); }} />{draft.type === "oidc" ? <Button type="button" disabled={discovering || !draft.issuer.trim()} onClick={() => void discoverOIDC()}>{discovering ? "发现中..." : "自动发现"}</Button> : null}</div></Field><Field label={i18n.text("ssoAuthorizationURL")} htmlFor="sso-auth"><Input id="sso-auth" type="url" disabled={discovering} aria-invalid={badAuthURL || undefined} value={draft.authorizationURL} onChange={(event) => setDraft({ ...draft, authorizationURL: event.target.value })} /></Field>{discoverNote ? <div style={{ gridColumn: "1 / -1", fontSize: "12px", color: "#2563eb" }} role="status">{discoverNote}</div> : null}{draft.type === "oidc" ? <><Field label={i18n.text("ssoTokenURL")} htmlFor="sso-token"><Input id="sso-token" type="url" aria-invalid={badTokenURL || undefined} value={draft.tokenURL ?? ""} onChange={(event) => setDraft({ ...draft, tokenURL: event.target.value })} /></Field><Field label={i18n.text("ssoUserInfoURL")} htmlFor="sso-userinfo"><Input id="sso-userinfo" type="url" aria-invalid={badUserInfoURL || undefined} value={draft.userInfoURL ?? ""} onChange={(event) => setDraft({ ...draft, userInfoURL: event.target.value })} /></Field></> : null}<Field label={draft.type==="saml"?"SP EntityID（服务提供方标识）":i18n.text("ssoClientID")} htmlFor="sso-client"><Input id="sso-client" aria-invalid={badClientID || undefined} value={draft.clientID} onChange={(event) => setDraft({ ...draft, clientID: event.target.value })} /></Field><Field label={i18n.text(draft.type === "saml" ? "ssoCertificate" : "ssoClientSecret")} help={i18n.text(draft.type === "saml" ? "ssoCertificateHelp" : "ssoSecretReplaceHelp")} htmlFor="sso-secret">{draft.type === "saml" ? <Textarea id="sso-secret" aria-invalid={badSecret || undefined} value={secret} onChange={(event) => setSecret(event.target.value)} /> : <Input id="sso-secret" type="password" autoComplete="new-password" aria-invalid={badSecret || undefined} value={secret} onChange={(event) => setSecret(event.target.value)} />}</Field><Field label={i18n.text("ssoCallbackURL")} help={i18n.text("ssoCallbackFixedHelp")} htmlFor="sso-callback"><Input id="sso-callback" readOnly value={redirectURL} /></Field>{draft.type === "oidc" ? <Field label={i18n.text("ssoScope")} htmlFor="sso-scope"><Input id="sso-scope" value={draft.scope ?? ""} onChange={(event) => setDraft({ ...draft, scope: event.target.value })} /></Field> : null}</div> : null}{step === 2 ? <div className="pi-sso-access-step"><label className="pi-toggle-card"><Checkbox checked={draft.autoCreateUsers} onChange={(event) => setDraft({ ...draft, autoCreateUsers: event.target.checked })} /><span className="praxis-title"><strong>{i18n.text("ssoJITLabel")}</strong><praxis-tip label={i18n.text("ssoJITLabel")} text={i18n.text("ssoJITHelp")} /></span></label><Field label={i18n.text("ssoDefaultRole")} htmlFor="sso-role"><praxis-choice config={{ inputId: "sso-role", label: i18n.text("ssoDefaultRole"), value: draft.defaultRoleKey ?? "", placeholder: i18n.text("ssoNoDefaultRole"), options: roles.map(role => ({ value: role.key, label: role.label, detail: role.key })), onPick: defaultRoleKey => setDraft({ ...draft, defaultRoleKey }) }} /></Field><section className="pi-structured-list"><div className="pi-section-heading"><span className="praxis-title"><strong>{i18n.text("ssoClaimMappings")}</strong><praxis-tip label={i18n.text("ssoClaimMappings")} text={i18n.text("ssoClaimMappingsHelp")} /></span><Button type="button" disabled={draft.roleMappings.length >= 64} onClick={() => setDraft({ ...draft, roleMappings: [...draft.roleMappings, { claim: "", match: "", roleKey: "" }] })}><Plus size={15} />{i18n.text("ssoAddMapping")}</Button></div>{draft.roleMappings.length === 0 ? <p className="pi-muted">{i18n.text("ssoNoMappings")}</p> : draft.roleMappings.map((mapping, index) => <MappingRow key={index} value={mapping} roles={roles} i18n={i18n} onChange={(value) => setDraft({ ...draft, roleMappings: draft.roleMappings.map((item, itemIndex) => itemIndex === index ? value : item) })} onRemove={() => setDraft({ ...draft, roleMappings: draft.roleMappings.filter((_, itemIndex) => itemIndex !== index) })} />)}</section></div> : null}{error ? <div className="pi-inline-error" role="alert"><AlertTriangle size={16} />{error}</div> : null}</div><div className="pi-dialog-actions" data-product-list-editor-actions><Button type="button" data-product-list-editor-cancel={step === 0 ? true : undefined} onClick={() => step === 0 ? onOpenChange(false) : setStep((value) => value - 1)}>{i18n.text(step === 0 ? "cancel" : "ssoBack")}</Button>{step < 2 ? <Button key="sso-next" type="button" variant="primary" onClick={next}>{i18n.text("ssoNext")}</Button> : <Button key="sso-submit" type="submit" data-product-list-editor-submit variant="primary" disabled={saving}>{i18n.text(saving ? "ssoSaving" : "ssoSave")}</Button>}</div></form></DialogContent></Dialog>;
}

function MappingRow({ value, roles, i18n, onChange, onRemove }: { value: SSORoleMapping; roles: RoleSummary[]; i18n: Translator; onChange(value: SSORoleMapping): void; onRemove(): void }) { return <div className="pi-sso-mapping-row"><Input aria-label={i18n.text("ssoClaim")} placeholder={i18n.text("ssoClaim")} value={value.claim} onChange={(event) => onChange({ ...value, claim: event.target.value })} /><Input aria-label={i18n.text("ssoMatch")} placeholder={i18n.text("ssoMatch")} value={value.match} onChange={(event) => onChange({ ...value, match: event.target.value })} /><praxis-choice config={{ label: i18n.text("ssoRole"), value: value.roleKey, options: roles.map(role => ({ value: role.key, label: role.label, detail: role.key })), onPick: roleKey => onChange({ ...value, roleKey }) }} /><Button type="button" variant="ghost" aria-label={i18n.text("ssoRemoveMapping")} onClick={onRemove}>×</Button></div>; }

function DomainDialog({ open, i18n, onOpenChange, onSave, onCloseAutoFocus }: { open: boolean; i18n: Translator; onOpenChange(value: boolean): void; onSave(value: string): Promise<void>; onCloseAutoFocus(event: Event): void }) { const [domain, setDomain] = useState(""); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); useEffect(() => { if (open) { setDomain(""); setError(""); } }, [open]); const submit = async (event: FormEvent) => { event.preventDefault(); if (!/^[^\s/@:*\[\]<>]+\.[^\s/@:*\[\]<>]+$/.test(domain)) { setError(i18n.text("ssoDomainInvalid")); return; } setSaving(true); try { await onSave(domain); } catch (cause) { setError(ssoFailure(cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error"), i18n)); } finally { setSaving(false); } }; return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent editor="create" title={i18n.text("ssoAddDomainTitle")} description={i18n.text("ssoAddDomainDescription")} closeLabel={i18n.text("close")} onCloseAutoFocus={onCloseAutoFocus}><form className="pi-form pi-dialog-editor-form" onSubmit={(event) => void submit(event)}><div className="pi-dialog-scroll" data-product-list-editor-scroll><Field label={i18n.text("ssoDomain")} help={i18n.text("ssoDomainHelp")} error={error || undefined} htmlFor="sso-domain"><Input id="sso-domain" autoComplete="off" value={domain} onChange={(event) => setDomain(event.target.value.toLowerCase())} /></Field></div><div className="pi-dialog-actions" data-product-list-editor-actions><Button type="button" data-product-list-editor-cancel onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" data-product-list-editor-submit variant="primary" disabled={saving}>{i18n.text(saving ? "ssoSaving" : "ssoCreateChallenge")}</Button></div></form></DialogContent></Dialog>; }

function PolicyDialog({ open, value, i18n, onOpenChange, onSave, onCloseAutoFocus }: { open: boolean; value?: SSOLoginPolicy; i18n: Translator; onOpenChange(value: boolean): void; onSave(value: SSOLoginPolicy): Promise<void>; onCloseAutoFocus(event: Event): void }) { const [local, setLocal] = useState(true); const [mfa, setMFA] = useState(false); const [saving, setSaving] = useState(false); const [error, setError] = useState(""); useEffect(() => { if (open && value) { setLocal(value.localPasswordEnabled); setMFA(value.requireMFAWhenEnrolled); setError(""); } }, [open, value]); const submit = async (event: FormEvent) => { event.preventDefault(); if (!value) return; if (!local) { setError(i18n.text("ssoPolicyLockout")); return; } setSaving(true); try { await onSave({ ...value, localPasswordEnabled: local, requireMFAWhenEnrolled: mfa }); } catch (cause) { setError(ssoFailure(cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error"), i18n)); } finally { setSaving(false); } }; return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent title={i18n.text("ssoEditPolicyTitle")} description={i18n.text("ssoEditPolicyDescription")} closeLabel={i18n.text("close")} onCloseAutoFocus={onCloseAutoFocus}><form className="pi-form" onSubmit={(event) => void submit(event)}><label className="pi-toggle-card"><Checkbox checked={local} disabled={local} onChange={(event) => setLocal(event.target.checked)} /><span className="praxis-title"><strong>{i18n.text("ssoLocalPassword")}</strong><praxis-tip label={i18n.text("ssoLocalPassword")} text={i18n.text("ssoLocalPasswordHelp")} /></span></label><label className="pi-toggle-card"><Checkbox checked={mfa} onChange={(event) => setMFA(event.target.checked)} /><span className="praxis-title"><strong>{i18n.text("ssoMFAWhenEnrolled")}</strong><praxis-tip label={i18n.text("ssoMFAWhenEnrolled")} text={i18n.text("ssoMFAHelp")} /></span></label><p className="pi-warning"><AlertTriangle size={16} />{i18n.text("ssoPolicyWarning")}</p>{error ? <div className="pi-inline-error">{error}</div> : null}<div className="pi-dialog-actions"><Button type="button" onClick={() => onOpenChange(false)}>{i18n.text("cancel")}</Button><Button type="submit" variant="primary" disabled={saving}>{i18n.text(saving ? "ssoSaving" : "ssoPublishPolicy")}</Button></div></form></DialogContent></Dialog>; }

function Detail({ label, value, code }: { label: string; value?: string; code?: boolean }) { return <div><dt>{label}</dt><dd>{code ? <code>{value || "—"}</code> : value || "—"}</dd></div>; }
function StatePanel({ title, body, tone = "empty", action }: { title: string; body?: string; tone?: "empty" | "error"; action?: React.ReactNode }) { return <div className={`pi-state pi-state--${tone}`}><strong>{title}</strong>{body ? <p>{body}</p> : null}{action}</div>; }
function setupStatus(value: string, i18n: Translator): string { const keys: Record<string, "ssoCheckConfigured" | "ssoCheckReview" | "ssoCheckBlocked" | "ssoCheckFailed"> = { configured: "ssoCheckConfigured", configured_manual_provider_review_required: "ssoCheckReview", blocked_missing_configuration: "ssoCheckBlocked", remote_check_failed: "ssoCheckFailed", provider_adapter_unavailable: "ssoCheckFailed" }; return i18n.text(keys[value] ?? "ssoNeedsAttention"); }
const providerKeyPattern = /^[a-z][a-z0-9_-]{1,63}$/;
type SSOProviderDraft = Omit<SSOProviderInput, "redirectURL" | "secret">;

function providerDraft(provider: SSOProvider | null): SSOProviderDraft { return provider ? { key: provider.key, label: provider.label, type: provider.type, issuer: provider.issuer, authorizationURL: provider.authorizationURL, tokenURL: provider.tokenURL, userInfoURL: provider.userInfoURL, clientID: provider.clientID, scope: provider.scope || "openid profile email", autoCreateUsers: provider.autoCreateUsers, defaultRoleKey: provider.defaultRoleKey, roleMappings: provider.roleMappings.map((value) => ({ ...value })), revision: provider.revision } : { key: "", label: "", type: "oidc", issuer: "", authorizationURL: "", tokenURL: "", userInfoURL: "", clientID: "", scope: "openid profile email", autoCreateUsers: false, defaultRoleKey: "", roleMappings: [], revision: 0 }; }
function providerCallbackURL(key: string): string {
  if (!providerKeyPattern.test(key)) return "";
  return `${window.location.origin}/api/auth/providers/${key}/callback`;
}
function validHTTPS(value: string): boolean { try { const parsed = new URL(value); return parsed.protocol === "https:" && Boolean(parsed.hostname) && !parsed.username && !parsed.password && !parsed.hash; } catch { return false; } }
function validProviderEndpoint(value: string, type: SSOProviderInput["type"]): boolean {
  if (type === "ldap") {
    try { const parsed = new URL(value); return (parsed.protocol === "ldaps:" || parsed.protocol === "ldap:") && Boolean(parsed.hostname); } catch { return false; }
  }
  return validHTTPS(value);
}
function validateProviderStep(value: SSOProviderDraft, secret: string, existing: boolean, step: number): "ssoProviderInvalid" | "ssoConnectionInvalid" | "ssoAccessInvalid" | undefined { if ((step === 0 || step === 2) && (!providerKeyPattern.test(value.key) || !plain(value.label, 1, 120))) return "ssoProviderInvalid"; if ((step === 1 || step === 2) && (!validProviderEndpoint(value.issuer, value.type) || !validProviderEndpoint(value.authorizationURL, value.type) || !plain(value.clientID, 1, 512) || (!existing && !secret) || (value.type === "oidc" && (!validHTTPS(value.tokenURL ?? "") || (value.userInfoURL && !validHTTPS(value.userInfoURL)) || !/^[A-Za-z0-9._:/-]+(?: [A-Za-z0-9._:/-]+)*$/.test(value.scope ?? ""))))) return "ssoConnectionInvalid"; if (step === 2 && (value.roleMappings.some((mapping) => !plain(mapping.claim, 1, 512) || !plain(mapping.match, 1, 512) || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(mapping.roleKey)) || (value.autoCreateUsers && !value.defaultRoleKey && value.roleMappings.length === 0))) return "ssoAccessInvalid"; }
function plain(value: string, minimum: number, maximum: number): boolean { return value.trim().length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value); }
function formatDate(value: string | undefined, i18n: Translator): string { if (!value) return "—"; const parsed = Date.parse(value); return Number.isFinite(parsed) ? i18n.date(parsed) : "—"; }
function ssoFailure(error: ApiFailure | undefined, i18n: Translator): string { if (!error) return i18n.text("ssoGenericError"); if (error.status === 401) return i18n.text("memberSessionExpired"); if (error.status === 403) return i18n.text("ssoForbidden"); if (error.status === 409 || error.status === 412) return i18n.text("ssoConflict"); return i18n.text("ssoGenericError"); }
