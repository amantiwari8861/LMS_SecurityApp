"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
        ux_mode?: "popup" | "redirect";
        cancel_on_tap_outside?: boolean;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type?: "standard" | "icon";
          theme?: "outline" | "filled_blue" | "filled_black";
          size?: "large" | "medium" | "small";
          text?: "signin_with" | "signup_with" | "continue_with" | "signin";
          shape?: "rectangular" | "pill" | "circle" | "square";
          logo_alignment?: "left" | "center";
          width?: number;
        },
      ) => void;
      prompt: () => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

type GsiState = {
  clientId: string | null;
  credentialHandler: ((response: GoogleCredentialResponse) => void) | null;
  promptRequested: boolean;
};

/**
 * `google.accounts.id.initialize()` and `prompt()` are global side effects.
 * Calling them again for every mount (Strict Mode, client navigations, or a
 * return to /login after logout) makes GSI keep multiple FedCM requests alive
 * and logs "initialize() is called multiple times". Keeping the state on
 * `globalThis` makes this a true singleton for the whole page, including Fast
 * Refresh re-evaluations of this module.
 */
function getGsiState(): GsiState {
  const holder = globalThis as typeof globalThis & {
    __lmsGsiState?: GsiState;
  };

  holder.__lmsGsiState ??= {
    clientId: null,
    credentialHandler: null,
    promptRequested: false,
  };

  return holder.__lmsGsiState;
}

type SocialAuthButtonsProps = {
  googleClientId: string;
};

function currentDestination(): string {
  const requested = new URLSearchParams(window.location.search).get("next");

  if (
    !requested ||
    !requested.startsWith("/") ||
    requested.startsWith("//") ||
    requested.includes("\\")
  ) {
    return "/dashboard";
  }

  try {
    const parsed = new URL(requested, window.location.origin);

    if (parsed.origin !== window.location.origin) {
      return "/dashboard";
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/dashboard";
  }
}

export default function SocialAuthButtons({
  googleClientId,
}: SocialAuthButtonsProps) {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement | null>(null);

  const [scriptReady, setScriptReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGithubClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();

      // The BFF responds with an external redirect to GitHub, so this must be
      // a full-page navigation rather than a client-side router push.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/api/auth/github/start?next=${encodeURIComponent(
        currentDestination(),
      )}`;
    },
    [],
  );

  const handleGoogleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (!response.credential) {
        return;
      }

      setPending(true);
      setError(null);

      try {
        const result = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: response.credential }),
        });

        const data = (await result
          .json()
          .catch(() => ({}))) as { message?: string };

        if (!result.ok) {
          setError(data.message ?? "Unable to sign in with Google.");
          return;
        }

        const destination = currentDestination();
        router.replace(destination);
        router.refresh();
      } catch {
        setError(
          "Cannot reach the server. Check your connection and try again.",
        );
      } finally {
        setPending(false);
      }
    },
    [router],
  );

  useEffect(() => {
    if (!googleClientId || !buttonRef.current) {
      return;
    }

    // Do not require `scriptReady` here: when /login and /register share the
    // already-loaded GSI script across a client navigation, onReady may not
    // fire again. `scriptReady` stays in the dependency list so the first load
    // re-runs this effect once the script appears.
    const google = window.google;
    const container = buttonRef.current;

    if (!google || !container) {
      return;
    }

    const gsi = getGsiState();

    // Point the one global GSI callback at this mounted instance, so a stale
    // page cannot handle credentials for the page the user is looking at.
    gsi.credentialHandler = handleGoogleCredential;

    // Initialize only once per client ID for the lifetime of the page. The
    // callback stays stable and delegates to whichever instance is current.
    if (gsi.clientId !== googleClientId) {
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          getGsiState().credentialHandler?.(response);
        },
        ux_mode: "popup",
        cancel_on_tap_outside: true,
      });

      gsi.clientId = googleClientId;
      gsi.promptRequested = false;
    }

    container.replaceChildren();
    google.accounts.id.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "pill",
      logo_alignment: "center",
      width: 320,
    });

    // Showing One Tap is best-effort: blockers and FedCM restrictions throw
    // from prompt(), which must not break the rest of the page. Request it at
    // most once per page load so two mounts never race on navigator.credentials.
    if (!gsi.promptRequested) {
      gsi.promptRequested = true;

      try {
        google.accounts.id.prompt();
      } catch {
        // Ignore: the rendered button still works.
      }
    }

    return () => {
      container.replaceChildren();

      if (gsi.credentialHandler === handleGoogleCredential) {
        gsi.credentialHandler = null;
      }
    };
  }, [scriptReady, googleClientId, handleGoogleCredential]);

  return (
    <div className="space-y-3">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="relative flex min-h-12 items-center justify-center">
        {googleClientId ? (
          <div ref={buttonRef} className="flex justify-center" />
        ) : (
          <p className="text-center text-xs text-muted">
            Google sign-in is unavailable until GOOGLE_CLIENT_ID is set.
          </p>
        )}

        {pending ? (
          <div className="absolute inset-0 grid place-items-center rounded-xl bg-background/80">
            <Loader2
              aria-hidden="true"
              size={18}
              className="animate-spin text-primary"
            />
            <span className="sr-only">Signing in with Google…</span>
          </div>
        ) : null}
      </div>

      <a
        href="/api/auth/github/start"
        onClick={handleGithubClick}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <GithubMark />
        Continue with GitHub
      </a>
    </div>
  );
}

function GithubMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
    >
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}
