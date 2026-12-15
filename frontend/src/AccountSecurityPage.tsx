import { PageIntro } from "./components/PageIntro";
import { AlertTriangle, CheckCircle2, Copy, Fingerprint, KeyRound, Lock, Plus, RefreshCw, ShieldAlert, ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import React, { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, Badge, Button, DEFAULT_PAGE_SIZE, Dialog, DialogContent, Field, Input, PaginationBar, type PageSizeOption } from "./components/ui";
import type { PraxisIdentityHost } from "./contracts";
import { translator, type Translator } from "./i18n";
import {
  accountSecurityClient,
  ApiFailure,
  breakGlassClient,
  breakGlassPermissions,
  decodeBase64URL,
  encodeBase64URL,
  passkeyClient,
  type AccountSecurityEnrollment,
  type AccountSecurityStatus,
  type BreakGlassAuditReport,
  type BreakGlassSecurityAlert,
  type PasskeyItem,
} from "./project-client";

type LoadState = "loading" | "ready" | "error";
type BreakGlassState = "loading" | "ready" | "restricted" | "error";

export function AccountSecurityPage({ host }: { host: PraxisIdentityHost }) {
  const i18n = useMemo(() => translator(host.locale), [host.locale]);
  const client = useMemo(() => accountSecurityClient(host), [host]);
  const passkeysApi = useMemo(() => passkeyClient(host), [host]);
  const breakGlassApi = useMemo(() => breakGlassClient(host), [host]);
  const webAuthnAvailable = supportsWebAuthn();
  const canReadBreakGlass = host.hasCapability(breakGlassPermissions.readAudit);

  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [status, setStatus] = useState<AccountSecurityStatus>();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollment, setEnrollment] = useState<AccountSecurityEnrollment>();
  const [enrollPassword, setEnrollPassword] = useState("");
  const [confirmCode, setConfirmCode] = useState("");
  const [disableOpen, setDisableOpen] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<ApiFailure>();
  const [notice, setNotice] = useState<string>();
  const sequence = useRef(0);

  const [passkeyState, setPasskeyState] = useState<LoadState>("loading");
  const [passkeys, setPasskeys] = useState<PasskeyItem[]>([]);
  const [passkeyFailure, setPasskeyFailure] = useState<ApiFailure>();
  const [registerOpen, setRegisterOpen] = useState(false);
  const [passkeyLabel, setPasskeyLabel] = useState("");
  const [passkeyBusy, setPasskeyBusy] = useState(false);
  const [passkeyDialogError, setPasskeyDialogError] = useState<string>();
  const [revokeTarget, setRevokeTarget] = useState<PasskeyItem>();
  const passkeySequence = useRef(0);
  const enrollButtonRef = useRef<HTMLButtonElement | null>(null);
  const addPasskeyButtonRef = useRef<HTMLButtonElement | null>(null);

  const [breakGlassState, setBreakGlassState] = useState<BreakGlassState>(canReadBreakGlass ? "loading" : "restricted");
  const [breakGlassAudit, setBreakGlassAudit] = useState<BreakGlassAuditReport>();
  const [breakGlassAlerts, setBreakGlassAlerts] = useState<BreakGlassSecurityAlert[]>([]);
  const breakGlassSequence = useRef(0);

  const loadTotp = useCallback(async () => {
    const current = ++sequence.current;
    setLoadState("loading");
    setFailure(undefined);
    try {
      const next = await client.status();
      if (current !== sequence.current) return;
      setStatus(next);
      setLoadState("ready");
    } catch (cause) {
      if (current !== sequence.current) return;
      setFailure(asFailure(cause));
      setLoadState("error");
    }
  }, [client]);

  const loadPasskeys = useCallback(async () => {
    const current = ++passkeySequence.current;
    setPasskeyState("loading");
    setPasskeyFailure(undefined);
    try {
      const items = await passkeysApi.list();
      if (current !== passkeySequence.current) return;
      setPasskeys(items);
      setPasskeyState("ready");
    } catch (cause) {
      if (current !== passkeySequence.current) return;
      setPasskeyFailure(asFailure(cause));
      setPasskeyState("error");
    }
  }, [passkeysApi]);

  const loadBreakGlass = useCallback(async () => {
    const current = ++breakGlassSequence.current;
    if (!canReadBreakGlass) {
      setBreakGlassAudit(undefined);
      setBreakGlassAlerts([]);
      setBreakGlassState("restricted");
      return;
    }
    setBreakGlassState("loading");
    try {
      const [audit, alerts] = await Promise.all([breakGlassApi.listAudit(), breakGlassApi.listAlerts()]);
      if (current !== breakGlassSequence.current) return;
      setBreakGlassAudit(audit);
      setBreakGlassAlerts(alerts);
      setBreakGlassState("ready");
    } catch (cause) {
      if (current !== breakGlassSequence.current) return;
      const err = asFailure(cause);
      if (err.status === 403) {
        setBreakGlassState("restricted");
      } else {
        setBreakGlassState("error");
      }
    }
  }, [breakGlassApi, canReadBreakGlass]);

  const loadAll = useCallback(async () => {
    await Promise.all([loadTotp(), loadPasskeys(), loadBreakGlass()]);
  }, [loadTotp, loadPasskeys, loadBreakGlass]);

  useEffect(() => {
    void loadAll();
    return () => {
      sequence.current += 1;
      passkeySequence.current += 1;
      breakGlassSequence.current += 1;
    };
  }, [loadAll]);

  function closeEnrollment() {
    if (busy) return;
    setEnrollOpen(false);
    setEnrollment(undefined);
    setEnrollPassword("");
    setConfirmCode("");
    setFailure(undefined);
  }

  function closeDisable() {
    if (busy) return;
    setDisableOpen(false);
    setDisablePassword("");
    setDisableCode("");
    setFailure(undefined);
  }

  function closeRegisterPasskey() {
    if (passkeyBusy) return;
    setRegisterOpen(false);
    setPasskeyLabel("");
    setPasskeyDialogError(undefined);
  }

  function closeRevokePasskey() {
    if (passkeyBusy) return;
    setRevokeTarget(undefined);
    setPasskeyDialogError(undefined);
  }

  async function beginEnrollment(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailure(undefined);
    try {
      const next = await client.enroll(enrollPassword);
      setEnrollPassword("");
      setEnrollment(next);
    } catch (cause) {
      setFailure(asFailure(cause));
    } finally {
      setBusy(false);
    }
  }

  async function confirmEnrollment(event: FormEvent) {
    event.preventDefault();
    if (!enrollment) return;
    setBusy(true);
    setFailure(undefined);
    try {
      const next = await client.confirm(enrollment.state, confirmCode);
      setStatus(next);
      setNotice(i18n.text("accountSecurityEnrollSuccess"));
      setEnrollOpen(false);
      setEnrollment(undefined);
      setConfirmCode("");
    } catch (cause) {
      setFailure(asFailure(cause));
    } finally {
      setBusy(false);
    }
  }

  async function disable(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailure(undefined);
    try {
      const next = await client.disable(disablePassword, disableCode);
      setStatus(next);
      setNotice(i18n.text("accountSecurityDisableSuccess"));
      setDisableOpen(false);
      setDisablePassword("");
      setDisableCode("");
    } catch (cause) {
      setFailure(asFailure(cause));
    } finally {
      setBusy(false);
    }
  }

  async function copySetupKey() {
    if (!enrollment) return;
    try {
      await navigator.clipboard.writeText(enrollment.setupKey);
      setNotice(i18n.text("accountSecurityCopied"));
    } catch {
      setFailure(new ApiFailure(0, "clipboard_unavailable"));
    }
  }

  async function registerPasskey(event: FormEvent) {
    event.preventDefault();
    const trimmedLabel = passkeyLabel.trim();
    if (!trimmedLabel || !webAuthnAvailable) return;
    setPasskeyBusy(true);
    setPasskeyDialogError(undefined);
    try {
      const challenge = await passkeysApi.beginRegistration();
      const publicKey: PublicKeyCredentialCreationOptions = {
        challenge: decodeBase64URL(challenge.publicKey.challenge),
        rp: challenge.publicKey.rp,
        user: {
          id: decodeBase64URL(challenge.publicKey.user.id),
          name: challenge.publicKey.user.name,
          displayName: challenge.publicKey.user.displayName,
        },
        pubKeyCredParams: challenge.publicKey.pubKeyCredParams,
        excludeCredentials: challenge.publicKey.excludeCredentials.map((entry) => ({
          type: entry.type,
          id: decodeBase64URL(entry.id),
        })),
        authenticatorSelection: challenge.publicKey.authenticatorSelection,
        timeout: challenge.publicKey.timeout,
        attestation: challenge.publicKey.attestation,
      };
      const created = await navigator.credentials.create({ publicKey });
      const attestation = extractAttestation(created);
      if (!attestation) {
        setPasskeyDialogError(i18n.text("accountSecurityPasskeysErrorUnsupported"));
        return;
      }
      await passkeysApi.completeRegistration({
        challengeId: challenge.challengeId,
        challenge: challenge.publicKey.challenge,
        label: trimmedLabel,
        rawId: encodeBase64URL(attestation.rawId),
        clientDataJSON: encodeBase64URL(attestation.clientDataJSON),
        attestationObject: encodeBase64URL(attestation.attestationObject),
      });
      setRegisterOpen(false);
      setPasskeyLabel("");
      setNotice(i18n.text("accountSecurityPasskeysRegisterSuccess"));
      await loadPasskeys();
    } catch (cause) {
      setPasskeyDialogError(passkeyErrorMessage(cause, i18n));
    } finally {
      setPasskeyBusy(false);
    }
  }

  async function confirmRevokePasskey(event: FormEvent) {
    event.preventDefault();
    if (!revokeTarget) return;
    setPasskeyBusy(true);
    setPasskeyDialogError(undefined);
    try {
      await passkeysApi.revokePasskey(revokeTarget.credentialId);
      setRevokeTarget(undefined);
      setNotice(i18n.text("accountSecurityPasskeysRevokeSuccess"));
      await loadPasskeys();
    } catch (cause) {
      setPasskeyDialogError(passkeyErrorMessage(cause, i18n));
    } finally {
      setPasskeyBusy(false);
    }
  }

  const [passkeyPage, setPasskeyPage] = useState(1);
  const [passkeyPageSize, setPasskeyPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const [bgPage, setBgPage] = useState(1);
  const [bgPageSize, setBgPageSize] = useState<PageSizeOption>(DEFAULT_PAGE_SIZE);
  const activePasskeyCount = passkeys.filter((item) => item.status === "active").length;
  const anyLoading = loadState === "loading" || passkeyState === "loading" || breakGlassState === "loading";
  const passkeyTotalPages = Math.max(1, Math.ceil(passkeys.length / passkeyPageSize));
  const safePasskeyPage = Math.min(passkeyPage, passkeyTotalPages);
  const pagePasskeys = useMemo(() => passkeys.slice((safePasskeyPage - 1) * passkeyPageSize, safePasskeyPage * passkeyPageSize), [passkeys, safePasskeyPage, passkeyPageSize]);
  const recentBreakGlassEvents = useMemo(() => (breakGlassAudit ? [...breakGlassAudit.events].reverse() : []), [breakGlassAudit]);
  const bgTotalPages = Math.max(1, Math.ceil(recentBreakGlassEvents.length / bgPageSize));
  const safeBgPage = Math.min(bgPage, bgTotalPages);
  const pageBreakGlassEvents = useMemo(() => recentBreakGlassEvents.slice((safeBgPage - 1) * bgPageSize, safeBgPage * bgPageSize), [recentBreakGlassEvents, safeBgPage, bgPageSize]);

  return (
    <main className="pi-page pi-account-security-page" lang={i18n.locale}>
      <header className="pi-page-header">
        <PageIntro title={i18n.text("accountSecurityTitle")} description={i18n.text("accountSecurityDescription")}
          help={i18n.text("accountSecurityAuthorityTitle")} scope={i18n.text("accountSecurityCurrentUser")}>
          <p>{i18n.text("accountSecurityAuthorityBody")}</p>
        </PageIntro>
        <Button variant="ghost" disabled={anyLoading || busy || passkeyBusy} onClick={() => void loadAll()}>
          <RefreshCw size={16} />
          {i18n.text("refresh")}
        </Button>
      </header>
      {notice ? (
        <div className="pi-notice pi-notice--success" role="status">
          <CheckCircle2 size={18} />
          <span>{notice}</span>
          <Button variant="ghost" aria-label={i18n.text("close")} onClick={() => setNotice(undefined)}>
            ×
          </Button>
        </div>
      ) : null}
      {failure && loadState === "ready" && !enrollOpen && !disableOpen ? (
        <div className="pi-inline-error" role="alert">
          <AlertTriangle size={17} />
          {accountSecurityFailure(failure, i18n)}
        </div>
      ) : null}

      <div className="pi-account-security-stack">
        <section className="pi-account-security-card" aria-live="polite" aria-busy={loadState === "loading"}>
          {loadState === "loading" ? <AccountSecurityState icon={<KeyRound size={28} />} title={i18n.text("accountSecurityLoading")} /> : null}
          {loadState === "error" ? (
            <AccountSecurityState
              icon={<ShieldOff size={28} />}
              title={accountSecurityFailure(failure, i18n)}
              action={<Button onClick={() => void loadTotp()}>{i18n.text("retry")}</Button>}
            />
          ) : null}
          {loadState === "ready" && status ? (
            <>
              <div className="pi-account-security-summary">
                <span className={status.enabled ? "is-enabled" : "is-disabled"} aria-hidden="true">
                  {status.enabled ? <ShieldCheck size={26} /> : <ShieldOff size={26} />}
                </span>
                <div className="praxis-title">
                  <h2>{i18n.text(status.enabled ? "accountSecurityEnabled" : "accountSecurityDisabled")}</h2>
                  <praxis-tip label={i18n.text(status.enabled ? "accountSecurityEnabled" : "accountSecurityDisabled")} text={i18n.text(status.enabled ? "accountSecurityEnabledBody" : "accountSecurityDisabledBody")} />
                </div>
                <Badge tone={status.enabled ? "success" : "warning"}>
                  {i18n.text(status.enabled ? "accountSecurityProtected" : "accountSecuritySetupRequired")}
                </Badge>
              </div>
              <div className="pi-account-security-facts">
                <div>
                  <span>{i18n.text("accountSecurityFactor")}</span>
                  <strong>{i18n.text("accountSecurityTOTP")}</strong>
                </div>
                <div>
                  <span>{i18n.text("accountSecurityCodePolicy")}</span>
                  <strong>{i18n.text("accountSecuritySixDigit")}</strong>
                </div>
                <div>
                  <span>{i18n.text("accountSecuritySecretPolicy")}</span>
                  <strong>{i18n.text("accountSecurityOneTimeOnly")}</strong>
                </div>
              </div>
              <div className="pi-account-security-actions">
                {status.enabled ? (
                  <Button
                    variant="danger"
                    onClick={() => {
                      setFailure(undefined);
                      setDisableOpen(true);
                    }}
                  >
                    {i18n.text("accountSecurityDisable")}
                  </Button>
                ) : (
                  <Button
                    ref={enrollButtonRef}
                    variant="primary"
                    onClick={() => {
                      setFailure(undefined);
                      setEnrollOpen(true);
                    }}
                  >
                    {i18n.text("accountSecurityEnable")}
                  </Button>
                )}
              </div>
            </>
          ) : null}
        </section>

        <section
          className="pi-account-security-card"
          aria-labelledby="account-security-passkeys-heading"
          aria-live="polite"
          aria-busy={passkeyState === "loading"}
        >
          <div className="pi-account-security-summary">
            <span className={activePasskeyCount > 0 ? "is-enabled" : "is-neutral"} aria-hidden="true">
              <Fingerprint size={26} />
            </span>
            <div className="praxis-title">
              <h2 id="account-security-passkeys-heading">{i18n.text("accountSecurityPasskeysTitle")}</h2>
              <praxis-tip label={i18n.text("accountSecurityPasskeysTitle")} text={i18n.text("accountSecurityPasskeysDescription")} />
            </div>
            <div className="pi-account-security-header-controls">
              {!webAuthnAvailable ? (
                <Badge tone="warning">{i18n.text("accountSecurityPasskeysUnavailableBadge")}</Badge>
              ) : (
                <Badge tone={activePasskeyCount > 0 ? "success" : "neutral"}>
                  {activePasskeyCount > 0
                    ? i18n.text("accountSecurityPasskeysCount", { count: activePasskeyCount })
                    : i18n.text("accountSecurityPasskeysNoneBadge")}
                </Badge>
              )}
              <Button
                ref={addPasskeyButtonRef}
                variant="primary"
                disabled={!webAuthnAvailable || passkeyBusy}
                onClick={() => {
                  setPasskeyDialogError(undefined);
                  setPasskeyLabel("");
                  setRegisterOpen(true);
                }}
              >
                <Plus size={16} />
                {i18n.text("accountSecurityPasskeysAdd")}
              </Button>
            </div>
          </div>

          {!webAuthnAvailable ? (
            <div className="pi-account-security-banner" role="status">
              <AlertTriangle size={17} />
              <p>{i18n.text("accountSecurityPasskeysUnavailableNotice")}</p>
            </div>
          ) : null}

          {passkeyState === "loading" ? (
            <AccountSecurityState icon={<Fingerprint size={26} />} title={i18n.text("accountSecurityPasskeysLoading")} compact />
          ) : null}

          {passkeyState === "error" ? (
            <AccountSecurityState
              icon={<ShieldOff size={26} />}
              title={passkeyErrorMessage(passkeyFailure, i18n)}
              action={<Button onClick={() => void loadPasskeys()}>{i18n.text("retry")}</Button>}
              compact
            />
          ) : null}

          {passkeyState === "ready" && passkeys.length === 0 ? (
            <AccountSecurityState
              icon={<Fingerprint size={26} />}
              title={i18n.text("accountSecurityPasskeysEmptyTitle")}
              description={i18n.text("accountSecurityPasskeysEmptyBody")}
              compact
            />
          ) : null}

          {passkeyState === "ready" && passkeys.length > 0 ? (
            <>
              <div className="pi-account-security-table-wrap">
                <table className="pi-table pi-account-security-table">
                  <thead>
                    <tr>
                      <th>{i18n.text("accountSecurityPasskeysColLabel")}</th>
                      <th>{i18n.text("accountSecurityPasskeysColAlgorithm")}</th>
                      <th>{i18n.text("accountSecurityPasskeysColUsage")}</th>
                      <th>{i18n.text("accountSecurityPasskeysColCreated")}</th>
                      <th>{i18n.text("accountSecurityPasskeysColStatus")}</th>
                      <th>{i18n.text("accountSecurityPasskeysColActions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagePasskeys.map((item) => (
                      <tr key={item.credentialId}>
                        <td>
                          <div className="pi-account-security-cell-stack">
                            <strong>{item.label}</strong>
                            <small>
                              {i18n.text(item.backupState || item.backupEligible ? "accountSecurityPasskeysSynced" : "accountSecurityPasskeysDeviceBound")}
                            </small>
                          </div>
                        </td>
                        <td>
                          <code className="pi-code">{item.algorithm}</code>
                        </td>
                        <td>
                          <div className="pi-account-security-cell-stack">
                            <span>{passkeySignCountLabel(item.signCount, i18n)}</span>
                            <small>
                              {item.lastUsedAt
                                ? i18n.text("accountSecurityPasskeysLastUsed", { time: i18n.date(Date.parse(item.lastUsedAt)) })
                                : i18n.text("accountSecurityPasskeysNeverUsed")}
                            </small>
                          </div>
                        </td>
                        <td className="pi-date">{i18n.date(Date.parse(item.createdAt))}</td>
                        <td>
                          <Badge tone={passkeyStatusTone(item.status)}>{passkeyStatusLabel(item.status, i18n)}</Badge>
                        </td>
                        <td>
                          {item.status === "active" ? (
                            <Button
                              variant="danger"
                              disabled={passkeyBusy}
                              onClick={() => {
                                setPasskeyDialogError(undefined);
                                setRevokeTarget(item);
                              }}
                            >
                              <Trash2 size={14} />
                              {i18n.text("accountSecurityPasskeysRevoke")}
                            </Button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pi-mobile-list">
                {pagePasskeys.map((item) => (
                  <div key={item.credentialId} className="pi-account-security-mobile-row">
                    <div>
                      <strong>{item.label}</strong>
                      <Badge tone={passkeyStatusTone(item.status)}>{passkeyStatusLabel(item.status, i18n)}</Badge>
                    </div>
                    <small>
                      {item.algorithm} · {passkeySignCountLabel(item.signCount, i18n)} ·{" "}
                      {i18n.date(Date.parse(item.createdAt))}
                    </small>
                    {item.status === "active" ? (
                      <Button
                        variant="danger"
                        disabled={passkeyBusy}
                        onClick={() => {
                          setPasskeyDialogError(undefined);
                          setRevokeTarget(item);
                        }}
                      >
                        <Trash2 size={14} />
                        {i18n.text("accountSecurityPasskeysRevoke")}
                      </Button>
                    ) : null}
                  </div>
                ))}
              </div>
              <PaginationBar
                page={safePasskeyPage}
                pageSize={passkeyPageSize}
                itemCount={pagePasskeys.length}
                total={passkeys.length}
                hasPrevious={safePasskeyPage > 1}
                hasNext={safePasskeyPage < passkeyTotalPages}
                i18n={i18n}
                onPrevious={() => setPasskeyPage((p) => Math.max(1, p - 1))}
                onNext={() => setPasskeyPage((p) => Math.min(passkeyTotalPages, p + 1))}
                onPageSizeChange={(next) => { setPasskeyPageSize(next); setPasskeyPage(1); }}
              />
            </>
          ) : null}
        </section>

        <section
          className="pi-account-security-card"
          aria-labelledby="account-security-break-glass-heading"
          aria-live="polite"
          aria-busy={breakGlassState === "loading"}
        >
          <div className="pi-account-security-summary">
            <span className="is-disabled" aria-hidden="true">
              <ShieldAlert size={26} />
            </span>
            <div className="praxis-title">
              <h2 id="account-security-break-glass-heading">{i18n.text("accountSecurityBreakGlassTitle")}</h2>
              <praxis-tip label={i18n.text("accountSecurityBreakGlassTitle")} text={i18n.text("accountSecurityBreakGlassDescription")} />
            </div>
            <Badge tone="warning">{i18n.text("accountSecurityBreakGlassBadgeEnforced")}</Badge>
          </div>

          <div className="pi-account-security-facts pi-account-security-facts--bordered">
            <div>
              <span>{i18n.text("accountSecurityBreakGlassFactAuth")}</span>
              <strong>{i18n.text("accountSecurityBreakGlassFactAuthValue")}</strong>
            </div>
            <div>
              <span>{i18n.text("accountSecurityBreakGlassFactSession")}</span>
              <strong>{i18n.text("accountSecurityBreakGlassFactSessionValue")}</strong>
            </div>
            <div>
              <span>{i18n.text("accountSecurityBreakGlassFactAudit")}</span>
              <strong>{i18n.text("accountSecurityBreakGlassFactAuditValue")}</strong>
            </div>
          </div>

          {breakGlassState === "loading" ? (
            <AccountSecurityState icon={<ShieldAlert size={24} />} title={i18n.text("accountSecurityBreakGlassLoading")} compact />
          ) : null}

          {breakGlassState === "restricted" ? (
            <div className="pi-account-security-restricted" role="status">
              <Lock size={18} />
              <div>
                <strong>{i18n.text("accountSecurityBreakGlassRestrictedTitle")}</strong>
                <p>{i18n.text("accountSecurityBreakGlassRestrictedBody")}</p>
              </div>
            </div>
          ) : null}

          {breakGlassState === "error" ? (
            <AccountSecurityState
              icon={<ShieldOff size={24} />}
              title={i18n.text("accountSecurityBreakGlassError")}
              action={<Button onClick={() => void loadBreakGlass()}>{i18n.text("retry")}</Button>}
              compact
            />
          ) : null}

          {breakGlassState === "ready" && breakGlassAudit ? (
            <div className="pi-account-security-breakglass-body">
              <div className="pi-account-security-breakglass-meta">
                <div>
                  <span>{i18n.text("accountSecurityBreakGlassChainLabel")}</span>
                  <Badge tone={breakGlassAudit.chainValid ? "success" : "danger"}>
                    {i18n.text(
                      breakGlassAudit.chainValid ? "accountSecurityBreakGlassChainVerified" : "accountSecurityBreakGlassChainTampered",
                    )}
                  </Badge>
                </div>
                <Badge tone="neutral">{i18n.text("accountSecurityBreakGlassEventsCount", { count: breakGlassAudit.events.length })}</Badge>
                <Badge tone={breakGlassAlerts.length > 0 ? "warning" : "neutral"}>
                  {i18n.text("accountSecurityBreakGlassAlertsCount", { count: breakGlassAlerts.length })}
                </Badge>
              </div>

              {recentBreakGlassEvents.length === 0 ? (
                <AccountSecurityState
                  icon={<ShieldCheck size={24} />}
                  title={i18n.text("accountSecurityBreakGlassEmptyTitle")}
                  description={i18n.text("accountSecurityBreakGlassEmptyBody")}
                  compact
                />
              ) : (
                <div className="pi-account-security-table-wrap" data-praxis-records>
                  <div className="pi-account-security-subhead">
                    <h3>{i18n.text("accountSecurityBreakGlassRecentEvents")}</h3>
                  </div>
                  <table className="pi-table pi-account-security-table pi-audit-events">
                    <thead>
                      <tr>
                        <th>{i18n.text("accountSecurityBreakGlassColEvent")}</th>
                        <th>{i18n.text("accountSecurityBreakGlassColAccount")}</th>
                        <th>{i18n.text("accountSecurityBreakGlassColOutcome")}</th>
                        <th>{i18n.text("accountSecurityBreakGlassColSeverity")}</th>
                        <th>{i18n.text("accountSecurityBreakGlassColTime")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageBreakGlassEvents.map((ev) => (
                        <tr key={ev.eventId}>
                          <td data-label={i18n.text("accountSecurityBreakGlassColEvent")}>
                            <div className="pi-account-security-cell-stack">
                              <code className="pi-code">{ev.eventType}</code>
                              <small>{ev.action}</small>
                            </div>
                          </td>
                          <td data-label={i18n.text("accountSecurityBreakGlassColAccount")}>
                            {ev.accountId ? <code className="pi-code">{ev.accountId}</code> : <span>{i18n.text("accountSecurityBreakGlassNoAccount")}</span>}
                          </td>
                          <td data-label={i18n.text("accountSecurityBreakGlassColOutcome")}>
                            <Badge tone={ev.outcome === "succeeded" ? "success" : "danger"}>{breakGlassOutcomeLabel(ev.outcome, i18n)}</Badge>
                          </td>
                          <td data-label={i18n.text("accountSecurityBreakGlassColSeverity")}>
                            <Badge tone={severityTone(ev.severity)}>{breakGlassSeverityLabel(ev.severity, i18n)}</Badge>
                          </td>
                          <td data-label={i18n.text("accountSecurityBreakGlassColTime")} className="pi-date">{i18n.date(Date.parse(ev.occurredAt))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <PaginationBar
                    page={safeBgPage}
                    pageSize={bgPageSize}
                    itemCount={pageBreakGlassEvents.length}
                    total={recentBreakGlassEvents.length}
                    hasPrevious={safeBgPage > 1}
                    hasNext={safeBgPage < bgTotalPages}
                    i18n={i18n}
                    onPrevious={() => setBgPage((p) => Math.max(1, p - 1))}
                    onNext={() => setBgPage((p) => Math.min(bgTotalPages, p + 1))}
                    onPageSizeChange={(next) => { setBgPageSize(next); setBgPage(1); }}
                  />
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>

      <Dialog
        open={enrollOpen}
        onOpenChange={(open) => {
          if (!open) closeEnrollment();
        }}
      >
        <DialogContent
          title={i18n.text(enrollment ? "accountSecurityConfirmTitle" : "accountSecurityEnrollTitle")}
          description={i18n.text(enrollment ? "accountSecurityConfirmDescription" : "accountSecurityEnrollDescription")}
          closeLabel={i18n.text("close")}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            enrollButtonRef.current?.focus();
          }}
        >
            {failure ? (
              <div className="pi-inline-error" role="alert">
                <AlertTriangle size={17} />
                {accountSecurityFailure(failure, i18n)}
              </div>
            ) : null}
            {!enrollment ? (
              <form className="pi-account-security-form" onSubmit={(event) => void beginEnrollment(event)}>
                <Field
                  label={i18n.text("accountSecurityCurrentPassword")}
                  help={i18n.text("accountSecurityPasswordHelp")}
                  htmlFor="account-security-enroll-password"
                >
                  <Input
                    id="account-security-enroll-password"
                    type="password"
                    autoComplete="current-password"
                    maxLength={4096}
                    required
                    value={enrollPassword}
                    onChange={(event) => setEnrollPassword(event.target.value)}
                  />
                </Field>
                <div className="pi-dialog-actions">
                  <Button type="button" disabled={busy} onClick={closeEnrollment}>
                    {i18n.text("cancel")}
                  </Button>
                  <Button type="submit" variant="primary" disabled={busy || enrollPassword.length === 0}>
                    {busy ? i18n.text("accountSecurityVerifying") : i18n.text("accountSecurityStart")}
                  </Button>
                </div>
              </form>
            ) : (
              <form className="pi-account-security-form" onSubmit={(event) => void confirmEnrollment(event)}>
                <div className="pi-account-security-secret">
                  <div>
                    <span>{i18n.text("accountSecuritySetupKey")}</span>
                    <strong>{i18n.text("accountSecurityShownOnce")}</strong>
                  </div>
                  <code>{enrollment.setupKey}</code>
                  <Button type="button" onClick={() => void copySetupKey()}>
                    <Copy size={16} />
                    {i18n.text("accountSecurityCopy")}
                  </Button>
                  <p>{i18n.text("accountSecuritySetupHelp", { expires: i18n.date(Date.parse(enrollment.expiresAt)) })}</p>
                </div>
                <Field
                  label={i18n.text("accountSecurityCode")}
                  help={i18n.text("accountSecurityCodeHelp")}
                  htmlFor="account-security-confirm-code"
                >
                  <Input
                    id="account-security-confirm-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={confirmCode}
                    onChange={(event) => setConfirmCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  />
                </Field>
                <div className="pi-dialog-actions">
                  <Button type="button" disabled={busy} onClick={closeEnrollment}>
                    {i18n.text("accountSecurityRestart")}
                  </Button>
                  <Button type="submit" variant="primary" disabled={busy || confirmCode.length !== 6}>
                    {busy ? i18n.text("accountSecurityConfirming") : i18n.text("accountSecurityConfirm")}
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
      </Dialog>

      <AlertDialog
        open={disableOpen}
        onOpenChange={(open) => {
          if (!open) closeDisable();
        }}
      >
        {disableOpen ? (
          <AlertDialogContent
            title={i18n.text("accountSecurityDisableTitle")}
            description={i18n.text("accountSecurityDisableDescription")}
          >
            <form className="pi-account-security-form" onSubmit={(event) => void disable(event)}>
              {failure ? (
                <div className="pi-inline-error" role="alert">
                  <AlertTriangle size={17} />
                  {accountSecurityFailure(failure, i18n)}
                </div>
              ) : null}
              <div className="pi-account-security-warning">
                <AlertTriangle size={18} />
                <p>{i18n.text("accountSecurityDisableImpact")}</p>
              </div>
              <Field label={i18n.text("accountSecurityCurrentPassword")} htmlFor="account-security-disable-password">
                <Input
                  id="account-security-disable-password"
                  type="password"
                  autoComplete="current-password"
                  maxLength={4096}
                  required
                  value={disablePassword}
                  onChange={(event) => setDisablePassword(event.target.value)}
                />
              </Field>
              <Field label={i18n.text("accountSecurityCode")} htmlFor="account-security-disable-code">
                <Input
                  id="account-security-disable-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={disableCode}
                  onChange={(event) => setDisableCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </Field>
              <div className="pi-dialog-actions">
                <AlertDialogCancel asChild>
                  <Button type="button" disabled={busy}>
                    {i18n.text("cancel")}
                  </Button>
                </AlertDialogCancel>
                <Button type="submit" variant="danger" disabled={busy || disablePassword.length === 0 || disableCode.length !== 6}>
                  {busy ? i18n.text("accountSecurityDisabling") : i18n.text("accountSecurityConfirmDisable")}
                </Button>
              </div>
            </form>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>

      <Dialog
        open={registerOpen}
        onOpenChange={(open) => {
          if (!open) closeRegisterPasskey();
        }}
      >
        <DialogContent
          title={i18n.text("accountSecurityPasskeysRegisterTitle")}
          description={i18n.text("accountSecurityPasskeysRegisterDescription")}
          closeLabel={i18n.text("close")}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            addPasskeyButtonRef.current?.focus();
          }}
        >
            <form className="pi-account-security-form" onSubmit={(event) => void registerPasskey(event)}>
              {passkeyDialogError ? (
                <div className="pi-inline-error" role="alert">
                  <AlertTriangle size={17} />
                  {passkeyDialogError}
                </div>
              ) : null}
              <Field
                label={i18n.text("accountSecurityPasskeysLabelField")}
                help={i18n.text("accountSecurityPasskeysLabelHelp")}
                htmlFor="account-security-passkey-label"
              >
                <Input
                  id="account-security-passkey-label"
                  type="text"
                  maxLength={80}
                  required
                  placeholder={i18n.text("accountSecurityPasskeysLabelPlaceholder")}
                  value={passkeyLabel}
                  onChange={(event) => setPasskeyLabel(event.target.value)}
                />
              </Field>
              <div className="pi-dialog-actions">
                <Button type="button" disabled={passkeyBusy} onClick={closeRegisterPasskey}>
                  {i18n.text("cancel")}
                </Button>
                <Button type="submit" variant="primary" disabled={passkeyBusy || passkeyLabel.trim().length === 0}>
                  {passkeyBusy ? i18n.text("accountSecurityPasskeysRegistering") : i18n.text("accountSecurityPasskeysRegisterConfirm")}
                </Button>
              </div>
            </form>
          </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => {
          if (!open) closeRevokePasskey();
        }}
      >
        {revokeTarget ? (
          <AlertDialogContent
            title={i18n.text("accountSecurityPasskeysRevokeTitle")}
            description={i18n.text("accountSecurityPasskeysRevokeDescription", { label: revokeTarget.label })}
          >
            <form className="pi-account-security-form" onSubmit={(event) => void confirmRevokePasskey(event)}>
              {passkeyDialogError ? (
                <div className="pi-inline-error" role="alert">
                  <AlertTriangle size={17} />
                  {passkeyDialogError}
                </div>
              ) : null}
              <div className="pi-account-security-warning">
                <AlertTriangle size={18} />
                <p>{i18n.text("accountSecurityPasskeysRevokeImpact")}</p>
              </div>
              <div className="pi-dialog-actions">
                <AlertDialogCancel asChild>
                  <Button type="button" disabled={passkeyBusy}>
                    {i18n.text("cancel")}
                  </Button>
                </AlertDialogCancel>
                <Button type="submit" variant="danger" disabled={passkeyBusy}>
                  {passkeyBusy ? i18n.text("accountSecurityPasskeysRevoking") : i18n.text("accountSecurityPasskeysConfirmRevoke")}
                </Button>
              </div>
            </form>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
    </main>
  );
}

function AccountSecurityState({
  icon,
  title,
  description,
  action,
  compact = false,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "pi-account-security-state pi-account-security-state--compact" : "pi-account-security-state"} role="status">
      {icon}
      <strong>{title}</strong>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}

function supportsWebAuthn(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.credentials === "object" &&
    navigator.credentials !== null &&
    typeof navigator.credentials.create === "function" &&
    typeof PublicKeyCredential !== "undefined"
  );
}

function extractAttestation(
  value: unknown,
): { rawId: ArrayBuffer | Uint8Array; clientDataJSON: ArrayBuffer | Uint8Array; attestationObject: ArrayBuffer | Uint8Array } | null {
  if (typeof value !== "object" || value === null) return null;
  const candidate = value as {
    rawId?: unknown;
    response?: { clientDataJSON?: unknown; attestationObject?: unknown };
  };
  if (
    !isBinaryBuffer(candidate.rawId) ||
    !candidate.response ||
    !isBinaryBuffer(candidate.response.clientDataJSON) ||
    !isBinaryBuffer(candidate.response.attestationObject)
  ) {
    return null;
  }
  return {
    rawId: candidate.rawId,
    clientDataJSON: candidate.response.clientDataJSON,
    attestationObject: candidate.response.attestationObject,
  };
}

function isBinaryBuffer(value: unknown): value is ArrayBuffer | Uint8Array {
  return value instanceof ArrayBuffer || value instanceof Uint8Array;
}

function passkeyStatusTone(status: PasskeyItem["status"]): "success" | "neutral" | "danger" {
  if (status === "active") return "success";
  if (status === "compromised") return "danger";
  return "neutral";
}

function passkeyStatusLabel(status: PasskeyItem["status"], i18n: Translator): string {
  if (status === "active") return i18n.text("accountSecurityPasskeysStatusActive");
  if (status === "compromised") return i18n.text("accountSecurityPasskeysStatusCompromised");
  return i18n.text("accountSecurityPasskeysStatusRevoked");
}

function passkeySignCountLabel(count: number, i18n: Translator): string {
  if (count === 1) return i18n.text("accountSecurityPasskeysSignCountSingle");
  return i18n.text("accountSecurityPasskeysSignCount", { count });
}

function breakGlassOutcomeLabel(outcome: string, i18n: Translator): string {
  const normalized = outcome.toLowerCase();
  if (normalized === "succeeded") return i18n.text("accountSecurityBreakGlassOutcomeSucceeded");
  if (normalized === "rejected") return i18n.text("accountSecurityBreakGlassOutcomeRejected");
  if (normalized === "failed") return i18n.text("accountSecurityBreakGlassOutcomeFailed");
  return outcome;
}

function breakGlassSeverityLabel(severity: string, i18n: Translator): string {
  const normalized = severity.toLowerCase();
  if (normalized === "critical") return i18n.text("accountSecurityBreakGlassSeverityCritical");
  if (normalized === "high") return i18n.text("accountSecurityBreakGlassSeverityHigh");
  if (normalized === "medium" || normalized === "warning") return i18n.text("accountSecurityBreakGlassSeverityMedium");
  if (normalized === "low") return i18n.text("accountSecurityBreakGlassSeverityLow");
  if (normalized === "info") return i18n.text("accountSecurityBreakGlassSeverityInfo");
  return severity;
}

function severityTone(severity: string): "danger" | "warning" | "neutral" {
  const normalized = severity.toLowerCase();
  if (normalized === "critical" || normalized === "high") return "danger";
  if (normalized === "medium" || normalized === "warning") return "warning";
  return "neutral";
}

function asFailure(cause: unknown): ApiFailure {
  return cause instanceof ApiFailure ? cause : new ApiFailure(0, "network_error");
}

function accountSecurityFailure(error: ApiFailure | undefined, i18n: Translator): string {
  if (!error) return i18n.text("accountSecurityGenericError");
  if (error.status === 401) return i18n.text("memberSessionExpired");
  if (error.status === 403) return i18n.text("accountSecurityCredentialError");
  if (error.status === 409) return i18n.text("accountSecurityConflict");
  if (error.status === 429) return i18n.text("accountSecurityRateLimited");
  if (error.code === "clipboard_unavailable") return i18n.text("accountSecurityClipboardError");
  return i18n.text("accountSecurityGenericError");
}

function passkeyErrorMessage(cause: unknown, i18n: Translator): string {
  if (cause instanceof ApiFailure) {
    if (cause.status === 401) return i18n.text("memberSessionExpired");
    if (cause.code === "webauthn.origin_not_allowed" || cause.code === "webauthn.rp_id_mismatch") {
      return i18n.text("accountSecurityPasskeysErrorOrigin");
    }
    if (cause.status === 409) return i18n.text("accountSecurityPasskeysErrorAlreadyRegistered");
    if (cause.status === 429) return i18n.text("accountSecurityRateLimited");
    return i18n.text("accountSecurityPasskeysErrorGeneric");
  }
  if (cause instanceof Error) {
    if (cause.name === "NotAllowedError" || cause.name === "AbortError") {
      return i18n.text("accountSecurityPasskeysErrorCancelled");
    }
    if (cause.name === "InvalidStateError") {
      return i18n.text("accountSecurityPasskeysErrorAlreadyRegistered");
    }
    if (cause.name === "SecurityError") {
      return i18n.text("accountSecurityPasskeysErrorOrigin");
    }
    if (cause.name === "NotSupportedError") {
      return i18n.text("accountSecurityPasskeysErrorUnsupported");
    }
  }
  return i18n.text("accountSecurityPasskeysErrorGeneric");
}
