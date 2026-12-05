import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const highlights = [
  "JWT access tokens with refresh rotation",
  "Role-aware dashboards for admins, instructors and trainees",
  "Courses, learning paths and certificates in one place",
];

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(0,140,255,0.22),transparent_38%),radial-gradient(circle_at_85%_85%,rgba(0,140,255,0.12),transparent_42%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:48px_48px]"
        />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <GraduationCap aria-hidden="true" size={20} />
            </span>
            LMS
          </Link>

          <div className="mt-20 max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles aria-hidden="true" size={13} />
              Spring Boot · JWT · RBAC
            </span>
            <h1 className="mt-6 text-5xl leading-[1.05] font-semibold tracking-tight">
              Learn with focus.
              <span className="block text-primary">Grow with confidence.</span>
            </h1>
            <p className="mt-5 text-base leading-7 text-muted">
              One account unlocks your courses, learning progress and
              certificates. Sign in to continue where you left off.
            </p>

            <ul className="mt-8 space-y-3">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm">
                  <CheckCircle2
                    aria-hidden="true"
                    size={18}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mt-12 rounded-2xl border border-border/80 bg-background/60 p-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-primary/15 text-primary">
              <ShieldCheck aria-hidden="true" size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold">Secure by design</p>
              <p className="text-xs text-muted">
                Tokens are stored in httpOnly cookies by the Next.js BFF.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to home
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold lg:hidden"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-white">
              <GraduationCap aria-hidden="true" size={17} />
            </span>
            LMS
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </div>

        <p className="text-center text-xs text-muted">
          By continuing you agree to the LMS terms and privacy policy.
        </p>
      </main>
    </div>
  );
}
