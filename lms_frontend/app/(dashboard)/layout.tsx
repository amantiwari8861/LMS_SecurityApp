"use client";

import { Suspense, useState } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import Chatbot from "@/components/layout/Chatbot";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={expanded ? "min-h-dvh [--nav-width:12rem]" : "min-h-dvh [--nav-width:var(--spacing-sidebar)]"}>

      <Header expanded={expanded} onToggle={() => setExpanded(value => !value)} />

      <Suspense fallback={null}><Sidebar expanded={expanded} /></Suspense>

      <div className="flex min-h-dvh flex-col pt-header pb-16 lg:pb-0 lg:pl-(--nav-width)">

        <main className="mx-auto w-full max-w-400 flex-1 px-4 py-6 lg:px-10">
          {children}
        </main>

        <Footer />

      </div>

      <Chatbot />

    </div>
  );
}