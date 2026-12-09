import { createRoot } from "react-dom/client";
import React from "react";
import styles from "./styles.css?inline";
import { WorkloadKeysPage } from "./WorkloadKeysPage";
import { assertHost, type MountedPraxisIdentityModule, type PraxisIdentityHost } from "./contracts";

const styleMarker = "praxis-identity-module-v0.1.0";
let mountCount = 0;

type SourceModuleRegistration = {
  moduleKey: string;
  ownerService: string;
  version: string;
  exports: Record<string, typeof mountPraxisIdentityModule>;
};

declare global {
  interface Window {
    __PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?: {
      register(value: SourceModuleRegistration): void;
    };
  }
}

export function mountPraxisIdentityModule(container: HTMLElement, host: PraxisIdentityHost): MountedPraxisIdentityModule {
  if (!(container instanceof HTMLElement)) throw new TypeError("Praxis Identity mount container is invalid");
  assertHost(host);
  ensureStyles();
  mountCount += 1;
  const root = createRoot(container);
  root.render(<WorkloadKeysPage host={host} />);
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

window.__PRAXIS_CONSOLE_SOURCE_MODULE_REGISTRY_V1__?.register({
  moduleKey: "praxis-identity",
  ownerService: "praxis-identity",
  version: "0.1.0",
  exports: { mountPraxisIdentityModule },
});

export type { MountedPraxisIdentityModule, PraxisIdentityHost } from "./contracts";
