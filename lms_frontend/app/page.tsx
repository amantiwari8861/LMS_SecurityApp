import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const features = [
  {
    icon: KeyRound,
    title: "JWT authentication",
    description:
      "Short-lived HS256 access tokens, rotating refresh tokens and reuse detection handled by lms_backend.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access",
    description:
      "Admin, instructor and trainee permissions stay separate. A role only unlocks what it owns.",
  },
  {
    icon: BookOpenCheck,
    title: "Courses and learning",
    description:
      "Browse the catalog, continue a course and keep your learning progress in one dashboard.",
  },
  {
    icon: Users,
    title: "One account, every device",
    description:
      "Each login creates its own refresh session, so signing out on one device does not end the others.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register with your name, email and password. The backend stores a BCrypt hash and assigns the trainee role.",
    endpoint: "POST /api/v1/auth/register",
  },
  {
    number: "02",
    title: "Sign in securely",
    description:
      "The Next.js BFF exchanges your credentials for a JWT pair and keeps both tokens in httpOnly cookies.",
    endpoint: "POST /api/v1/auth/login",
  },
  {
    number: "03",
    title: "Open your dashboard",
    description:
      "Your role is read from the access token, so the dashboard and protected routes match your permissions.",
    endpoint: "GET /api/v1/me",
  },
];

const endpoints = [
  { method: "POST", path: "/api/v1/auth/register", note: "create account" },
  { method: "POST", path: "/api/v1/auth/login", note: "issue token pair" },
  { method: "GET", path: "/api/v1/me", note: "current identity" },
  { method: "POST", path: "/api/v1/auth/refresh", note: "rotate tokens" },
  { method: "POST", path: "/api/v1/auth/logout", note: "revoke session" },
];

const methodStyles: Record<string, string> = {
  GET: "bg-emerald-500/10 text-emerald-300",
  POST: "bg-primary/10 text-primary",
};

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-hidden">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <GraduationCap aria-hidden="true" size={20} />
            </span>
            <span className="text-lg tracking-tight">LMS</span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="hidden items-center gap-8 text-sm text-muted md:flex"
          >
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-foreground"
            >
              How it works
            </a>
            <a href="#api" className="transition-colors hover:text-foreground">
              Backend API
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Get started
              <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(0,140,255,0.16),transparent_34%),radial-gradient(circle_at_88%_18%,rgba(0,140,255,0.1),transparent_38%)]"
          />
          <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pt-16 pb-20 lg:grid-cols-[1.02fr_0.98fr] lg:px-8 lg:pt-24 lg:pb-28">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Sparkles aria-hidden="true" size={13} />
                Powered by Spring Boot and JWT
              </span>

              <h1 className="mt-6 text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Everything you need to{" "}
                <span className="text-primary">learn, teach and grow.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">
                One LMS for courses, progress and certificates, with a secure
                authentication flow that is wired directly to the
                <span className="text-foreground"> lms_backend</span> REST API.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Create free account
                  <ArrowRight aria-hidden="true" size={18} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface px-6 text-sm font-semibold transition hover:bg-surface-hover"
                >
                  Sign in to dashboard
                </Link>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
                <div>
                  <dt className="text-xs text-muted">Access token</dt>
                  <dd className="mt-1 text-lg font-semibold">15 min</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Refresh session</dt>
                  <dd className="mt-1 text-lg font-semibold">7 days</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Default role</dt>
                  <dd className="mt-1 text-lg font-semibold text-primary">
                    TRAINEE
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/10 blur-2xl"
              />
              <div className="rounded-3xl border border-border bg-surface p-5 shadow-2xl shadow-black/40 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-red-400/80" />
                    <span className="size-2.5 rounded-full bg-amber-300/80" />
                    <span className="size-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    200 OK
                  </span>
                </div>

                <p className="mt-5 font-mono text-xs text-muted">
                  POST /api/v1/auth/login
                </p>

                <div className="mt-3 rounded-xl border border-border bg-background p-4">
                  <p className="text-[11px] tracking-wide text-muted uppercase">
                    Response
                  </p>
                  <div className="mt-2 space-y-1.5 font-mono text-[11px] leading-5">
                    <p className="text-foreground/80">
                      accessToken: <span className="text-primary">eyJhbGci…</span>
                    </p>
                    <p className="text-foreground/80">
                      refreshToken:{" "}
                      <span className="text-emerald-300">rotating…</span>
                    </p>
                    <p className="text-foreground/80">
                      roles:{" "}
                      <span className="text-amber-300">
                        [&quot;TRAINEE&quot;]
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Welcome back, John</p>
                      <p className="mt-0.5 text-xs text-muted">
                        Your learning dashboard
                      </p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                      TRAINEE
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {["Courses", "Progress", "Awards"].map((item) => (
                      <div
                        key={item}
                        className="rounded-lg border border-border bg-surface p-3"
                      >
                        <p className="text-[10px] text-muted">{item}</p>
                        <p className="mt-1 text-sm font-semibold">
                          {item === "Courses"
                            ? "12"
                            : item === "Progress"
                              ? "68%"
                              : "4"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-[11px] text-muted">
                  <CheckCircle2
                    aria-hidden="true"
                    size={14}
                    className="text-emerald-400"
                  />
                  Tokens stored in httpOnly cookies by the Next.js BFF
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-y border-border bg-surface/40">
          <div className="mx-auto w-full max-w-7xl px-5 py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">Features</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Built for a real, role-aware LMS
              </h2>
              <p className="mt-4 text-muted">
                The frontend does not fake a session. Every sign-in, token
                refresh and profile lookup goes through the backend.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, description }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-border bg-background p-6 transition-colors hover:border-primary/40"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon aria-hidden="true" size={22} />
                  </span>
                  <h3 className="mt-5 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto w-full max-w-7xl px-5 py-20 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                From account to dashboard in three steps
              </h2>
              <p className="mt-4 max-w-md text-muted">
                Registration and login are handled by the Next.js route handlers,
                which call the Spring Boot endpoints on the server. The browser
                never receives the raw tokens.
              </p>
              <Link
                href="/register"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Try the flow
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>

            <ol className="space-y-4">
              {steps.map((step) => (
                <li
                  key={step.number}
                  className="rounded-2xl border border-border bg-surface p-6"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                      {step.number}
                    </span>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <code className="ml-auto rounded-md border border-border bg-background px-2 py-1 font-mono text-[11px] text-muted">
                      {step.endpoint}
                    </code>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-muted">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="api" className="border-y border-border bg-surface/40">
          <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2 lg:items-center lg:px-8">
            <div>
              <p className="text-sm font-semibold text-primary">Backend API</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Synced with lms_backend
              </h2>
              <p className="mt-4 max-w-lg text-muted">
                The frontend proxies auth requests through{" "}
                <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
                  /api/auth/*
                </code>{" "}
                and forwards cookies to the Spring Boot API. Set{" "}
                <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs">
                  BACKEND_API_URL
                </code>{" "}
                to change the backend host.
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    aria-hidden="true"
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-400"
                  />
                  Spring Security validates every protected request.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    aria-hidden="true"
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-400"
                  />
                  Refresh rotation and reuse detection stay on the backend.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2
                    aria-hidden="true"
                    size={18}
                    className="mt-0.5 shrink-0 text-emerald-400"
                  />
                  The dashboard reads your identity from{" "}
                  <code className="font-mono text-xs">GET /api/v1/me</code>.
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-background">
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <p className="text-sm font-semibold">Auth endpoints</p>
                <span className="font-mono text-[10px] text-muted">
                  http://localhost:8080
                </span>
              </div>
              <ul className="divide-y divide-border/70">
                {endpoints.map((endpoint) => (
                  <li
                    key={endpoint.path}
                    className="flex flex-wrap items-center gap-3 px-5 py-4"
                  >
                    <span
                      className={`w-14 rounded-md px-2 py-1 text-center font-mono text-[10px] font-bold ${
                        methodStyles[endpoint.method] ??
                        "bg-surface text-muted"
                      }`}
                    >
                      {endpoint.method}
                    </span>
                    <code className="font-mono text-xs text-foreground/85">
                      {endpoint.path}
                    </code>
                    <span className="ml-auto text-[11px] text-muted">
                      {endpoint.note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 py-20 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-primary/10 px-6 py-14 text-center sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,140,255,0.22),transparent_60%)]"
            />
            <div className="relative">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to start learning?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted">
                Create your account today and open the dashboard immediately.
                Your first role is trainee, with more permissions available from
                the backend.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Create account
                  <ArrowRight aria-hidden="true" size={18} />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-background px-6 text-sm font-semibold transition hover:bg-surface-hover"
                >
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-white">
              <GraduationCap aria-hidden="true" size={17} />
            </span>
            LMS
          </div>
          <p>
            Frontend for <span className="text-foreground">lms_backend</span> ·
            Spring Boot 4 · Next.js 16
          </p>
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
