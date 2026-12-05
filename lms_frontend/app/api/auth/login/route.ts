import { NextResponse } from "next/server";

import {
  BackendUnavailableError,
  backendFetch,
  readBackendError,
} from "@/lib/backend";
import { setSessionCookies, type AuthTokens } from "@/lib/auth";

type LoginBody = {
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  let body: LoginBody;

  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json(
      { message: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password =
    typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  }

  try {
    const upstream = await backendFetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!upstream.ok) {
      const { message, fieldErrors } = await readBackendError(
        upstream,
        upstream.status === 401
          ? "Invalid email or password."
          : "Unable to sign in.",
      );

      return NextResponse.json(
        { message, fieldErrors },
        { status: upstream.status },
      );
    }

    const tokens = (await upstream.json()) as AuthTokens;
    const response = NextResponse.json({
      user: { email, roles: tokens.roles ?? [] },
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

    console.error("Login proxy failed", error);
    return NextResponse.json(
      { message: "Unexpected error while signing in." },
      { status: 500 },
    );
  }
}
