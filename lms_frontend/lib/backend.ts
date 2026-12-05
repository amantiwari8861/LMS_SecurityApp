import "server-only";

export const BACKEND_URL = (
  process.env.BACKEND_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 8_000;

export class BackendUnavailableError extends Error {
  constructor() {
    super("The LMS backend is not reachable.");
    this.name = "BackendUnavailableError";
  }
}

/** Mirrors the JSON error body produced by lms_backend. */
type BackendErrorPayload = {
  status?: number;
  error?: string;
  message?: string;
  detail?: string;
  title?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
};

export type BackendError = {
  message: string;
  fieldErrors?: Record<string, string>;
};

/**
 * Small server-side wrapper around the Spring Boot API.
 * Keeping this on the server means the browser never talks to
 * localhost:8080 directly and never sees the JWT pair.
 */
export async function backendFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  try {
    return await fetch(`${BACKEND_URL}${path}`, {
      ...init,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new BackendUnavailableError();
  }
}

/**
 * Reads the backend's { status, error, message, path, fieldErrors } body and
 * returns a safe message for the UI. Older/plain-text error bodies fall back
 * to the supplied message.
 */
export async function readBackendError(
  response: Response,
  fallback: string,
): Promise<BackendError> {
  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    return { message: fallback };
  }

  if (typeof payload === "string") {
    return { message: payload.trim() || fallback };
  }

  if (!payload || typeof payload !== "object") {
    return { message: fallback };
  }

  const body = payload as BackendErrorPayload;
  let message = fallback;

  for (const key of ["message", "detail", "error", "title"] as const) {
    const value = body[key];
    if (typeof value === "string" && value.trim()) {
      message = value.trim();
      break;
    }
  }

  const fieldErrors: Record<string, string> = {};

  if (body.fieldErrors && typeof body.fieldErrors === "object") {
    for (const [field, value] of Object.entries(body.fieldErrors)) {
      if (typeof value === "string" && value.trim()) {
        fieldErrors[field] = value.trim();
      }
    }
  }

  return Object.keys(fieldErrors).length > 0
    ? { message, fieldErrors }
    : { message };
}
