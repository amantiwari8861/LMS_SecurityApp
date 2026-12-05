"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return <section role="alert"><h2>Unable to load this page</h2><button className="mt-3 underline" onClick={reset}>Try again</button></section>;
}