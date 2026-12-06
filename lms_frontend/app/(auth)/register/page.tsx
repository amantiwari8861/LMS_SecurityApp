import type { Metadata } from "next";
import { Suspense } from "react";

import AuthForm from "@/components/auth/AuthForm";
import OAuthErrorNotice from "@/components/auth/OAuthErrorNotice";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";

export const metadata: Metadata = {
  title: "Create account · LMS",
  description: "Create your LMS account.",
};

export default function RegisterPage() {
  return (
    <div>
      <p className="text-sm font-semibold text-primary">Get started</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight">
        Create your account
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted">
        Create an account with Google, GitHub, or your email. New accounts start
        with the trainee role and can be assigned other roles later.
      </p>

      <div className="mt-8 space-y-6">
        <Suspense fallback={null}>
          <OAuthErrorNotice />
        </Suspense>

        <SocialAuthButtons
          googleClientId={process.env.GOOGLE_CLIENT_ID ?? ""}
        />

        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium tracking-wide text-muted uppercase">
            or continue with email
          </span>
          <span aria-hidden="true" className="h-px flex-1 bg-border" />
        </div>

        <AuthForm mode="register" />
      </div>
    </div>
  );
}
