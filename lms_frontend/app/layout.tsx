import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Learning Management System", description: "Course catalog and learning dashboard" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body className="min-h-dvh antialiased">{children}</body></html>;
}