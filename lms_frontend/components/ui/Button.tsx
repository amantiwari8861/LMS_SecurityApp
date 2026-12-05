import type { ComponentProps } from "react";

export default function Button({ className = "", ...props }: ComponentProps<"button">) {
  return <button type="button" className={`rounded-md border border-border px-3 py-2 hover:bg-surface-hover ${className}`} {...props} />;
}