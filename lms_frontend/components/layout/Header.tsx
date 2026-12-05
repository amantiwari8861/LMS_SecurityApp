import Link from "next/link";
import { Menu } from "lucide-react";

import UserMenu from "@/components/auth/UserMenu";

interface HeaderProps {
  expanded: boolean;
  onToggle: () => void;
}

export default function Header({ expanded, onToggle }: HeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-header items-center justify-between gap-2 border-b border-border bg-background pr-4">
      <div className="flex items-center">
        <button
          type="button"
          aria-label={expanded ? "Hide navigation labels" : "Show navigation labels"}
          aria-controls="dashboard-navigation"
          aria-expanded={expanded}
          onClick={onToggle}
          className="mx-2 grid size-12 place-items-center rounded-md text-primary hover:bg-surface-hover focus-visible:outline-primary"
        >
          <Menu aria-hidden="true" size={24} />
        </button>
        <Link href="/dashboard" className="text-xl font-bold">LMS</Link>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <nav aria-label="Quick links" className="hidden items-center gap-4 text-sm md:flex">
          <Link href="/courses">Explore</Link>
          <Link href="/jobs">Jobs</Link>
          <Link href="/playlists">Playlists</Link>
        </nav>

        <span aria-hidden="true" className="hidden h-6 w-px bg-border md:block" />

        <UserMenu />
      </div>
    </header>
  );
}
