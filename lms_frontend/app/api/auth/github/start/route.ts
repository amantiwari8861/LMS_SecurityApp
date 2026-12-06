import { randomBytes } from "node:crypto";

import { NextResponse } from "next/server";

import {
  OAUTH_STATE_COOKIE,
  OAUTH_STATE_MAX_AGE,
  githubRedirectUri,
  loginErrorUrl,
  safeNextPath,
} from "@/lib/oauth";

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();

  if (!clientId) {
    return NextResponse.redirect(
      loginErrorUrl(request, "GitHub sign-in is not configured."),
    );
  }

  const requestUrl = new URL(request.url);
  const next = safeNextPath(requestUrl.searchParams.get("next"));
  const state = randomBytes(32).toString("base64url");

  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", clientId);
  authorize.searchParams.set("redirect_uri", githubRedirectUri(request));
  authorize.searchParams.set("scope", "read:user user:email");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("allow_signup", "true");

  const response = NextResponse.redirect(authorize);

  response.cookies.set({
    name: OAUTH_STATE_COOKIE,
    value: JSON.stringify({ state, next }),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OAUTH_STATE_MAX_AGE,
  });

  return response;
}
