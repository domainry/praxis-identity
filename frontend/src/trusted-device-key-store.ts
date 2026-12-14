const DATABASE_NAME = "praxis-identity-trusted-device-keys";
const STORE_NAME = "device-keys";
const DATABASE_VERSION = 1;
const PUBLIC_KEY_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const FINGERPRINT_PATTERN = /^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/;

type StoredKeyRecord = {
  recordKey: string;
  state: "pending" | "registered";
  deviceId: string;
  publicKey: string;
  keyFingerprint: string;
  privateKey: CryptoKey;
  createdAtMillis: number;
};

export interface PendingTrustedDeviceKey {
  pendingId: string;
  publicKey: string;
  keyFingerprint: string;
}

export interface TrustedDeviceKeyReference {
  deviceId: string;
  keyFingerprint: string;
}

export interface TrustedDeviceKeyCandidate {
  deviceId: string;
  keyFingerprint: string;
  status: "trusted" | "revoked";
}

export async function prepareTrustedDeviceKey(): Promise<PendingTrustedDeviceKey> {
  requireBrowserCryptography();
  const pair = await crypto.subtle.generateKey({ name: "Ed25519" }, false, ["sign", "verify"]) as CryptoKeyPair;
  if (pair.privateKey.extractable || !pair.publicKey.extractable) throw new Error("trusted_device_key_policy_failed");
  const publicKeyBytes = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  if (publicKeyBytes.byteLength !== 32) throw new Error("trusted_device_key_policy_failed");
  const publicKey = base64URL(publicKeyBytes);
  const keyFingerprint = await fingerprint(publicKeyBytes);
  const pendingId = crypto.randomUUID();
  const record: StoredKeyRecord = {
    recordKey: pendingRecordKey(pendingId),
    state: "pending",
    deviceId: "",
    publicKey,
    keyFingerprint,
    privateKey: pair.privateKey,
    createdAtMillis: Date.now(),
  };
  await putRecord(record);
  return { pendingId, publicKey, keyFingerprint };
}

export async function commitTrustedDeviceKey(pendingId: string, deviceId: string): Promise<void> {
  if (!validIdentifier(pendingId) || !validIdentifier(deviceId)) throw new Error("trusted_device_key_invalid");
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(pendingRecordKey(pendingId));
      request.onsuccess = () => {
        const record = parseRecord(request.result);
        if (!record || record.state !== "pending") {
          transaction.abort();
          return;
        }
        store.put({ ...record, recordKey: registeredRecordKey(deviceId), state: "registered", deviceId });
        store.delete(record.recordKey);
      };
      request.onerror = () => transaction.abort();
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("trusted_device_key_write_failed"));
      transaction.onabort = () => reject(transaction.error ?? new Error("trusted_device_key_write_failed"));
    });
  } finally {
    database.close();
  }
}

export async function discardPendingTrustedDeviceKey(pendingId: string): Promise<void> {
  if (!validIdentifier(pendingId)) return;
  await deleteRecord(pendingRecordKey(pendingId));
}

export async function deleteTrustedDeviceKey(deviceId: string): Promise<void> {
  if (!validIdentifier(deviceId)) return;
  await deleteRecord(registeredRecordKey(deviceId));
}

export async function reconcileTrustedDeviceKeys(devices: readonly TrustedDeviceKeyCandidate[]): Promise<TrustedDeviceKeyReference[]> {
  const records = await readRecords();
  const candidates = new Map(devices.map((device) => [device.keyFingerprint, device]));
  const matched: TrustedDeviceKeyReference[] = [];
  for (const record of records) {
    if (!await usableRecord(record)) continue;
    const candidate = candidates.get(record.keyFingerprint);
    if (!candidate) continue;
    if (record.state === "pending") await commitTrustedDeviceKey(record.recordKey.slice("pending:".length), candidate.deviceId);
    if (candidate.status === "trusted") matched.push({ deviceId: candidate.deviceId, keyFingerprint: record.keyFingerprint });
  }
  return matched;
}

async function usableRecord(record: StoredKeyRecord): Promise<boolean> {
  if (record.privateKey.extractable || record.privateKey.algorithm.name !== "Ed25519" || !record.privateKey.usages.includes("sign")) return false;
  try {
    const publicKeyBytes = fromBase64URL(record.publicKey);
    if (await fingerprint(publicKeyBytes) !== record.keyFingerprint) return false;
    const publicKey = await crypto.subtle.importKey("raw", publicKeyBytes, { name: "Ed25519" }, false, ["verify"]);
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const signature = await crypto.subtle.sign({ name: "Ed25519" }, record.privateKey, challenge);
    return crypto.subtle.verify({ name: "Ed25519" }, publicKey, signature, challenge);
  } catch {
    return false;
  }
}

async function fingerprint(publicKey: Uint8Array): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", publicKey));
  return base64URL(digest);
}

function requireBrowserCryptography(): void {
  if (typeof indexedDB === "undefined" || !globalThis.crypto?.subtle || typeof globalThis.crypto.randomUUID !== "function") {
    throw new Error("trusted_device_key_unsupported");
  }
}

function openDatabase(): Promise<IDBDatabase> {
  requireBrowserCryptography();
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME, { keyPath: "recordKey" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("trusted_device_key_store_unavailable"));
    request.onblocked = () => reject(new Error("trusted_device_key_store_unavailable"));
  });
}

async function putRecord(record: StoredKeyRecord): Promise<void> {
  const database = await openDatabase();
  try {
    await transactionPromise(database, "readwrite", (store) => store.put(record));
  } finally {
    database.close();
  }
}

async function deleteRecord(recordKey: string): Promise<void> {
  const database = await openDatabase();
  try {
    await transactionPromise(database, "readwrite", (store) => store.delete(recordKey));
  } finally {
    database.close();
  }
}

async function readRecords(): Promise<StoredKeyRecord[]> {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve((request.result as unknown[]).map(parseRecord).filter((value): value is StoredKeyRecord => value !== undefined));
      request.onerror = () => reject(request.error ?? new Error("trusted_device_key_read_failed"));
      transaction.onerror = () => reject(transaction.error ?? new Error("trusted_device_key_read_failed"));
    });
  } finally {
    database.close();
  }
}

function transactionPromise(database: IDBDatabase, mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    operation(transaction.objectStore(STORE_NAME));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("trusted_device_key_write_failed"));
    transaction.onabort = () => reject(transaction.error ?? new Error("trusted_device_key_write_failed"));
  });
}

function parseRecord(value: unknown): StoredKeyRecord | undefined {
  if (!isRecord(value) || (value.state !== "pending" && value.state !== "registered") ||
      typeof value.recordKey !== "string" || typeof value.deviceId !== "string" ||
      typeof value.publicKey !== "string" || !PUBLIC_KEY_PATTERN.test(value.publicKey) ||
      typeof value.keyFingerprint !== "string" || !FINGERPRINT_PATTERN.test(value.keyFingerprint) ||
      typeof value.createdAtMillis !== "number" || !Number.isSafeInteger(value.createdAtMillis) || value.createdAtMillis <= 0 ||
      !isCryptoKey(value.privateKey)) return undefined;
  if (value.state === "pending" && (!value.recordKey.startsWith("pending:") || value.deviceId !== "")) return undefined;
  if (value.state === "registered" && (!validIdentifier(value.deviceId) || value.recordKey !== registeredRecordKey(value.deviceId))) return undefined;
  return value as StoredKeyRecord;
}

function isCryptoKey(value: unknown): value is CryptoKey {
  return typeof CryptoKey !== "undefined" && value instanceof CryptoKey;
}

function pendingRecordKey(pendingId: string): string { return `pending:${pendingId}`; }
function registeredRecordKey(deviceId: string): string { return `device:${deviceId}`; }
function validIdentifier(value: string): boolean { return /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/.test(value); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }

function base64URL(value: Uint8Array): string {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64URL(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}
