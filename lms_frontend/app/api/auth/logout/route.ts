import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { REFRESH_COOKIE } from "@/lib/auth-constants";
import { clearSessionCookies } from "@/lib/auth";
import { backendFetch } from "@/lib/backend";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (refreshToken) {
    try {
      await backendFetch("/api/v1/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Local cookies are still cleared below, so the browser is signed out
      // even when the backend is temporarily unavailable.
    }
  }

  const response = new NextResponse(null, { status: 204 });
  clearSessionCookies(response);
  return response;
}
