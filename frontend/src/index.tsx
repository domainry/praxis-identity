import { provideChoices } from "./choices";
import { createRoot } from "react-dom/client";
import React from "react";
import styles from "./styles.css?inline";
import { AccountSecurityPage } from "./AccountSecurityPage";
import { AccessPoliciesPage } from "./AccessPoliciesPage";
import { MembersPage } from "./MembersPage";
import { OrganizationsPage } from "./OrganizationsPage";
import { ResourceDelegationsPage } from "./ResourceDelegationsPage";
import { RolesPage } from "./RolesPage";
import { ServiceAccountsPage } from "./ServiceAccountsPage";
import { SSOPage } from "./SSOPage";
import { TrustedDevicesPage } from "./TrustedDevicesPage";
import { WorkloadKeysPage } from "./WorkloadKeysPage";
import { assertHost, type MountedPraxisIdentityModule, type PraxisIdentityHost } from "./contracts";

const styleMarker = "praxis-identity-module-v0.10.0";
let mountCount = 0;

type SourceModuleMount = (container: HTMLElement, host: PraxisIdentityHost) => MountedPraxisIdentityModule;

type SourceModuleRegistration = { provideChoices: typeof provideChoices;
  moduleKey: string;
  ownerService: string;
  version: string;
  exports: Record<string, SourceModuleMount>;
};

declare global {
  interface Window {
    __PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?: {
      register(value: SourceModuleRegistration): void;
    };
  }
}

export function mountPraxisIdentityModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <WorkloadKeysPage host={host} />);
}

export function mountPraxisIdentityOrganizationsModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <OrganizationsPage host={host} />);
}

export function mountPraxisIdentityMembersModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <MembersPage host={host} />);
}

export function mountPraxisIdentityRolesModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <RolesPage host={host} />);
}

export function mountPraxisIdentityServiceAccountsModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <ServiceAccountsPage host={host} />);
}

export function mountPraxisIdentitySSOModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <SSOPage host={host} />);
}

export function mountPraxisIdentityAccessPoliciesModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <AccessPoliciesPage host={host} />);
}

export function mountPraxisIdentityTrustedDevicesModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <TrustedDevicesPage host={host} />);
}

export function mountPraxisIdentityResourceDelegationsModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <ResourceDelegationsPage host={host} />);
}

export function mountPraxisIdentityAccountSecurityModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  return mountPage(container, host, <AccountSecurityPage host={host} />);
}

function mountPage(container: HTMLElement, host: PraxisIdentityHost, page: React.ReactNode): MountedPraxisIdentityModule {
  if (!(container instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  assertHost(host);
  ensureStyles();
  mountCount += 1;
  const root = createRoot(container);
  root.render(page);
  let mounted = true;
  return {
    unmount() {
      if (!mounted) return;
      mounted = false;
      root.unmount();
      mountCount -= 1;
      if (mountCount === 0) document.querySelector(`style[data-praxis-module="${styleMarker}"]`)?.remove();
    },
  };
}

function ensureStyles(): void {
  if (document.querySelector(`style[data-praxis-module="${styleMarker}"]`)) return;
  const element = document.createElement("style");
  element.dataset.praxisModule = styleMarker;
  element.textContent = styles;
  document.head.append(element);
}

declare const __PRAXIS_IDENTITY_MODULE_VERSION__: string;

window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?.register({ provideChoices,
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: __PRAXIS_IDENTITY_MODULE_VERSION__,
  exports: { mountPraxisIdentityModule, mountPraxisIdentityOrganizationsModule, mountPraxisIdentityMembersModule, mountPraxisIdentityRolesModule, mountPraxisIdentityServiceAccountsModule, mountPraxisIdentitySSOModule, mountPraxisIdentityAccessPoliciesModule, mountPraxisIdentityTrustedDevicesModule, mountPraxisIdentityResourceDelegationsModule, mountPraxisIdentityAccountSecurityModule },
});

export type { MountedPraxisIdentityModule, PraxisIdentityHost } from "./contracts";
