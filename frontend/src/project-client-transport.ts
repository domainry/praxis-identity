export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
    this.name = "ApiFailure";
  }
}

export async function responseJSON(response: Response, limit = 64 * 1024): Promise<unknown> {
  if (!response.ok) throw await failureFrom(response);
  const type = response.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (type !== "application/json") throw new ApiFailure(502, "invalid_response");
  const text = await readLimitedText(response, limit);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiFailure(502, "invalid_response");
  }
}

export async function responseNoContent(response: Response): Promise<void> {
  if (!response.ok) throw await failureFrom(response);
  if (response.status !== 204) throw new ApiFailure(502, "invalid_response");
  const text = await readLimitedText(response, 1);
  if (text !== "") throw new ApiFailure(502, "invalid_response");
}

async function failureFrom(response: Response): Promise<ApiFailure> {
  let code = "request_failed";
  try {
    const type = response.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase();
    if (type === "application/json") {
      const value = JSON.parse(await readLimitedText(response, 8 * 1024)) as unknown;
      if (isRecord(value) && validBoundedString(value.code, 1, 128)) code = value.code;
    }
  } catch {
    // A malformed dependency response is intentionally collapsed to a stable local code.
  }
  return new ApiFailure(response.status, code);
}

async function readLimitedText(response: Response, limit: number): Promise<string> {
  const declaredLength = Number(response.headers.get("Content-Length"));
  if (Number.isFinite(declaredLength) && declaredLength > limit) throw new ApiFailure(502, "response_too_large");
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let result = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      throw new ApiFailure(502, "response_too_large");
    }
    result += decoder.decode(value, { stream: true });
  }
  return result + decoder.decode();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validBoundedString(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum;
}
