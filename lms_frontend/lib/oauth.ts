import "server-only";

export const OAUTH_STATE_COOKIE = "lms_oauth_state";
export const OAUTH_STATE_MAX_AGE = 60 * 10;

export const DEFAULT_AFTER_AUTH = "/dashboard";

const SAFE_ORIGIN = "http://lms.local";

/**
 * Only same-origin, absolute paths are accepted so the OAuth callback cannot
 * be used as an open redirect. Parsing against a placeholder origin also
 * rejects values such as `/\evil.com`, which some browsers normalise to a
 * protocol-relative URL.
 */
export function safeNextPath(
  value: string | null | undefined,
): string {
  if (!value) {
    return DEFAULT_AFTER_AUTH;
  }

  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\")
  ) {
    return DEFAULT_AFTER_AUTH;
  }

  let parsed: URL;

  try {
    parsed = new URL(value, SAFE_ORIGIN);
  } catch {
    return DEFAULT_AFTER_AUTH;
  }

  if (parsed.origin !== SAFE_ORIGIN) {
    return DEFAULT_AFTER_AUTH;
  }

  if (parsed.pathname.startsWith("/api/")) {
    return DEFAULT_AFTER_AUTH;
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function appOrigin(request: Request): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ??
    new URL(request.url).origin
  );
}

export function githubRedirectUri(request: Request): string {
  return (
    process.env.GITHUB_REDIRECT_URI?.trim() ||
    `${appOrigin(request)}/api/auth/github/callback`
  );
}

export function loginErrorUrl(request: Request, message: string): URL {
  const url = new URL("/login", appOrigin(request));
  url.searchParams.set("error", message);
  return url;
}
