import { NextResponse } from "next/server";

import {
  BackendUnavailableError,
  backendFetch,
  readBackendError,
} from "@/lib/backend";
import { setSessionCookies, type AuthTokens } from "@/lib/auth";

type GoogleBody = {
  credential?: unknown;
};

export async function POST(request: Request) {
  let body: GoogleBody;

  try {
    body = (await request.json()) as GoogleBody;
  } catch {
    return NextResponse.json(
      { message: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const credential =
    typeof body?.credential === "string" ? body.credential.trim() : "";

  if (!credential) {
    return NextResponse.json(
      { message: "A Google credential is required." },
      { status: 400 },
    );
  }

  try {
    const upstream = await backendFetch("/api/v1/auth/oauth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });

    if (!upstream.ok) {
      const { message, fieldErrors } = await readBackendError(
        upstream,
        "Unable to sign in with Google.",
      );

      return NextResponse.json(
        { message, fieldErrors },
        { status: upstream.status },
      );
    }

    const tokens = (await upstream.json()) as AuthTokens;
    const response = NextResponse.json({
      user: { roles: tokens.roles ?? [] },
    });

    setSessionCookies(response, tokens);
    return response;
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

    console.error("Google sign-in proxy failed", error);
    return NextResponse.json(
      { message: "Unexpected error while signing in with Google." },
      { status: 500 },
    );
  }
}
