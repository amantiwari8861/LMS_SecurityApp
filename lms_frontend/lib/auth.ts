import "server-only";
import type { NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_MAX_AGE,
  REFRESH_COOKIE,
  REFRESH_COOKIE_MAX_AGE,
} from "@/lib/auth-constants";
import { backendFetch } from "@/lib/backend";

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType?: string;
  accessExpiresIn?: number;
  refreshExpiresIn?: number;
  roles?: string[];
};

export type SessionUser = {
  userId: string;
  email: string;
  roles: string[];
  sessionId?: string;
};

const isProduction = process.env.NODE_ENV === "production";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isProduction,
    path: "/",
    maxAge,
  };
}

export function setSessionCookies(
  response: NextResponse,
  tokens: AuthTokens,
): void {
  response.cookies.set({
    name: ACCESS_COOKIE,
    value: tokens.accessToken,
    ...cookieOptions(tokens.accessExpiresIn ?? ACCESS_COOKIE_MAX_AGE),
  });

  response.cookies.set({
    name: REFRESH_COOKIE,
    value: tokens.refreshToken,
    ...cookieOptions(tokens.refreshExpiresIn ?? REFRESH_COOKIE_MAX_AGE),
  });
}

export function clearSessionCookies(response: NextResponse): void {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    response.cookies.set({
      name,
      value: "",
      ...cookieOptions(0),
    });
  }
}

export async function fetchCurrentUser(
  accessToken: string,
): Promise<SessionUser | null> {
  const response = await backendFetch("/api/v1/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    return null;
  }

  const user = (await response.json()) as SessionUser;

  if (!user?.email || !Array.isArray(user.roles)) {
    return null;
  }

  return user;
}

export async function refreshTokens(
  refreshToken: string,
): Promise<AuthTokens | null> {
  const response = await backendFetch("/api/v1/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    return null;
  }

  const tokens = (await response.json()) as AuthTokens;

  if (!tokens?.accessToken || !tokens?.refreshToken) {
    return null;
  }

  return tokens;
}
