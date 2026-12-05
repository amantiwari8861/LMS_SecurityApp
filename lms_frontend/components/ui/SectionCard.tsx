import type { ReactNode } from "react";

interface SectionCardProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function SectionCard({
  title,
  children,
  action,
  className = "",
}: SectionCardProps) {
  return (
    <section
      className={`rounded-lg border border-border bg-surface p-4 ${className}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>

      {children}
    </section>
  );
}