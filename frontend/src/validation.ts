const identifierPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const base64URLPattern = /^[A-Za-z0-9_-]{43}$/;
const privateMaterialPattern = /(?:PRIVATE[\s_-]*KEY|BEGIN[\s_-]|OPENSSH|PKCS\s*#?8)/i;

export interface RotateValues {
  sourceKeyId: string;
  newKeyId: string;
  publicKey: string;
  expiresAt: string;
  reason: string;
}

export type RotateField = keyof RotateValues;
export type RotateErrors = Partial<Record<RotateField, string>>;

export function validIdentifier(value: string): boolean {
  return identifierPattern.test(value.trim());
}

export function validatePublicKey(value: string): "required" | "private" | "invalid" | undefined {
  const normalized = value.trim();
  if (!normalized) return "required";
  if (privateMaterialPattern.test(normalized) || normalized.includes("=") || /\s/.test(normalized)) return "private";
  if (!base64URLPattern.test(normalized)) return "invalid";
  try {
    const base64 = normalized.replaceAll("-", "+").replaceAll("_", "/") + "=";
    const decoded = atob(base64);
    if (decoded.length !== 32) return "invalid";
  } catch {
    return "invalid";
  }
  return undefined;
}

export function validReason(value: string): boolean {
  const normalized = value.trim();
  return normalized.length >= 3 && normalized.length <= 512 && !/[\u0000\r\n<>&]/.test(normalized);
}

export function futureMillis(value: string, now = Date.now()): number | undefined {
  if (!value) return undefined;
  const millis = new Date(value).getTime();
  return Number.isFinite(millis) && millis > now ? millis : Number.NaN;
}

export function operationKey(prefix: "rotate" | "revoke"): string {
  return `${prefix}:${crypto.randomUUID()}`;
}
