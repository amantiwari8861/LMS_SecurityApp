import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from "@/lib/auth-constants";
import {
  clearSessionCookies,
  fetchCurrentUser,
  refreshTokens,
  setSessionCookies,
} from "@/lib/auth";
import { BackendUnavailableError } from "@/lib/backend";

function sessionExpired() {
  const response = NextResponse.json(
    { message: "Your session has expired. Please sign in again." },
    { status: 401 },
  );

  clearSessionCookies(response);
  return response;
}

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (!accessToken && !refreshToken) {
    return sessionExpired();
  }

  try {
    if (accessToken) {
      const user = await fetchCurrentUser(accessToken);

      if (user) {
        return NextResponse.json({ user });
      }
    }

    // Access token expired or invalid: rotate the refresh token,
    // persist the new pair and retry the profile lookup.
    if (refreshToken) {
      const tokens = await refreshTokens(refreshToken);

      if (tokens) {
        const user = await fetchCurrentUser(tokens.accessToken);

        if (user) {
          const response = NextResponse.json({ user });
          setSessionCookies(response, tokens);
          return response;
        }
      }
    }
  } catch (error) {
    if (error instanceof BackendUnavailableError) {
      return NextResponse.json(
        {
          message:
            "Cannot reach the LMS backend. Start lms_backend on http://localhost:8080 and try again.",
        },
        { status: 503 },
      );
    }

    console.error("Session lookup failed", error);
    return NextResponse.json(
      { message: "Unexpected error while checking your session." },
      { status: 500 },
    );
  }

  return sessionExpired();
}
