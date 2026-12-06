"use client";

import { useSearchParams } from "next/navigation";

/**
 * Shows the ?error= message that the GitHub callback adds when a social
 * sign-in cannot be completed.
 */
export default function OAuthErrorNotice() {
  const searchParams = useSearchParams();
  const message = searchParams.get("error");

  if (!message) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
    >
      {message}
    </div>
  );
}
