"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";

type SessionUser = {
  userId: string;
  email: string;
  roles: string[];
  sessionId?: string;
};

export default function UserMenu() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/login");
          return null;
        }

        if (!response.ok) {
          return null;
        }

        const data = (await response.json()) as { user?: SessionUser };
        return data.user ?? null;
      })
      .then((nextUser) => {
        if (active && nextUser) {
          setUser(nextUser);
        }
      })
      .catch(() => {
        // The dashboard still renders; protected API calls will surface errors.
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    setPending(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear the client view even if the network call fails.
    } finally {
      setPending(false);
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="hidden min-w-0 items-center gap-2 lg:flex">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-primary">
          <UserRound aria-hidden="true" size={18} />
        </span>
        <div className="min-w-0">
          <p className="max-w-52 truncate text-xs font-medium">
            {user?.email ?? "Signed in"}
          </p>
          <p className="flex items-center gap-1 text-[10px] text-muted">
            <ShieldCheck aria-hidden="true" size={11} />
            {user?.roles?.length ? user.roles.join(" · ") : "Checking session…"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={pending}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-medium transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LogOut aria-hidden="true" size={15} />
        <span className="hidden sm:inline">
          {pending ? "Signing out…" : "Sign out"}
        </span>
      </button>
    </div>
  );
}
