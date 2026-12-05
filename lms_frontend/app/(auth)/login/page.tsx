import type { Metadata } from "next";

import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in · LMS",
  description: "Sign in to your LMS account.",
};

export default function LoginPage() {
  return (
    <div>
      <p className="text-sm font-semibold text-primary">Welcome back</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight">
        Sign in to your account
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted">
        Enter the email and password you registered with. New accounts start
        with the trainee role.
      </p>

      <div className="mt-8">
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
