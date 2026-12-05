import type { Metadata } from "next";

import AuthForm from "@/components/auth/AuthForm";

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
        Registration creates a trainee account. You can be assigned other roles
        from the backend later.
      </p>

      <div className="mt-8">
        <AuthForm mode="register" />
      </div>
    </div>
  );
}
