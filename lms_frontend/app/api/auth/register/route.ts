import { NextResponse } from "next/server";

import {
  BackendUnavailableError,
  backendFetch,
  readBackendError,
} from "@/lib/backend";
import { setSessionCookies, type AuthTokens } from "@/lib/auth";

type RegisterBody = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  let body: RegisterBody;

  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { message: "Send a valid JSON body." },
      { status: 400 },
    );
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password =
    typeof body?.password === "string" ? body.password : "";

  if (!name || !email || !password) {
    return NextResponse.json(
      { message: "Name, email and password are required." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { message: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  try {
    const upstream = await backendFetch("/api/v1/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!upstream.ok) {
      const { message, fieldErrors } = await readBackendError(
        upstream,
        upstream.status === 409
          ? "An account with this email already exists."
          : "Unable to create your account. Check the details and try again.",
      );

      return NextResponse.json(
        { message, fieldErrors },
        { status: upstream.status },
      );
    }

    // The backend returns 201 without tokens, so sign the new user in
    // immediately and send them straight to the dashboard.
    const login = await backendFetch("/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!login.ok) {
      const signInError = await readBackendError(
        login,
        "Unable to sign in with the new account.",
      );

      return NextResponse.json(
        {
          message: `Account created. ${signInError.message} Please sign in with your new credentials.`,
          fieldErrors: signInError.fieldErrors,
          redirectToLogin: true,
        },
        { status: 201 },
      );
    }

    const tokens = (await login.json()) as AuthTokens;
    const response = NextResponse.json(
      { user: { name, email, roles: tokens.roles ?? [] } },
      { status: 201 },
    );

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

    console.error("Register proxy failed", error);
    return NextResponse.json(
      { message: "Unexpected error while creating your account." },
      { status: 500 },
    );
  }
}
