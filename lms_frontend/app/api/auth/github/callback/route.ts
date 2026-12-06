import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { setSessionCookies, type AuthTokens } from "@/lib/auth";
import {
  BackendUnavailableError,
  backendFetch,
  readBackendError,
} from "@/lib/backend";
import {
  OAUTH_STATE_COOKIE,
  appOrigin,
  loginErrorUrl,
  safeNextPath,
} from "@/lib/oauth";

type StoredState = {
  state?: unknown;
  next?: unknown;
};

function clearStateCookie(response: NextResponse): void {
  response.cookies.set({
    name: OAUTH_STATE_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const providerError = url.searchParams.get("error");

  const cookieStore = await cookies();
  const rawState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  let stored: StoredState | null = null;

  if (rawState) {
    try {
      stored = JSON.parse(rawState) as StoredState;
    } catch {
      stored = null;
    }
  }

  const next = safeNextPath(
    typeof stored?.next === "string" ? stored.next : null,
  );

  function fail(message: string): NextResponse {
    const response = NextResponse.redirect(loginErrorUrl(request, message));
    clearStateCookie(response);
    return response;
  }

  if (providerError) {
    return fail("GitHub sign-in was cancelled.");
  }

  if (!code) {
    return fail("GitHub did not return an authorization code.");
  }

  if (
    !stored ||
    typeof stored.state !== "string" ||
    !state ||
    stored.state !== state
  ) {
    return fail("GitHub sign-in could not be verified. Please try again.");
  }

  try {
    const upstream = await backendFetch("/api/v1/auth/oauth/github", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });

    if (!upstream.ok) {
      const { message } = await readBackendError(
        upstream,
        "Unable to sign in with GitHub.",
      );

      return fail(message);
    }

    const tokens = (await upstream.json()) as AuthTokens;
    const response = NextResponse.redirect(
      new URL(next, appOrigin(request)),
    );

    clearStateCookie(response);
    setSessionCookies(response, tokens);

    return response;
  } catch (error) {
    if (error instanceof BackendUnavailableError) {
      return fail(
        "Cannot reach the LMS backend. Start lms_backend on http://localhost:8080 and try again.",
      );
    }

    console.error("GitHub callback failed", error);
    return fail("Unexpected error while signing in with GitHub.");
  }
}
