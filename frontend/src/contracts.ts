export const identityAudience = "praxis-identity" as const;

export type SupportedLocale = "en-US" | "zh-CN" | "ja-JP";

export interface BrokerRequest {
  audience: typeof identityAudience;
  path: string;
  init?: RequestInit;
}

export interface PraxisIdentityHost {
  choices?: Partial<Record<"workspaces", import("./choice").ChoiceSource>>;
  locale: string;
  hasCapability(capability: string): boolean;
  request(input: BrokerRequest): Promise<Response>;
  requestActionAssurance(): Promise<string>;
}

export interface MountedPraxisIdentityModule {
  unmount(): void;
}

export function assertHost(value: PraxisIdentityHost): void {
  if (
    !value ||
    typeof value.locale !== "string" ||
    typeof value.hasCapability !== "function" ||
    typeof value.request !== "function" ||
    typeof value.requestActionAssurance !== "function"
  ) {
    throw new TypeError("Praxis Identity host contract is invalid");
  }
}
