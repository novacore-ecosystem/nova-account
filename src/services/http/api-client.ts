/** Error raised when the backend refuses or fails a call */
export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface Envelope<T> {
  success?: boolean;
  message?: string;
  messageCode?: string | null;
  data?: T;
}

/** Same-origin gateway prefix of the account service; the proxy adds the session */
export const ACCOUNTS_PATH = "/api/accounts";

type Method = "GET" | "POST" | "PUT" | "DELETE";

/**
 * Calls the account service through the app's own proxy and unwraps the
 * backend envelope. A refusal arrives as an `ApiError` with the backend code
 */
export async function apiRequest<T>(
  method: Method,
  path: string,
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${ACCOUNTS_PATH}${path}`, {
      method,
      headers: {
        accept: "application/json",
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Unreachable", "The server cannot be reached", 0);
  }

  const envelope = (await response
    .json()
    .catch(() => null)) as Envelope<T> | null;
  if (!response.ok || envelope?.success === false)
    throw new ApiError(
      envelope?.messageCode ?? `Http${response.status}`,
      envelope?.message ?? "The request failed",
      response.status,
    );

  return envelope?.data as T;
}

/** Query string from the filled values only */
export function toQuery(
  values: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values))
    if (value !== undefined && value !== "") params.set(key, String(value));

  const text = params.toString();
  return text ? `?${text}` : "";
}
