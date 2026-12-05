"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  House,

  BookOpen,
  GraduationCap,
  Award,
  UserRound,
} from "lucide-react";

const navigation = [
  { label: "Home", href: "/dashboard", icon: House },

  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Learning", href: "/my-learning", icon: GraduationCap },
  { label: "Awards", href: "/certificates", icon: Award },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export default function Sidebar({ expanded }: { expanded: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className="
        fixed bottom-0 left-0 z-40
        h-16 w-full
        border-t border-border bg-background

        lg:top-header lg:h-auto lg:w-(--nav-width)
        lg:border-t-0 lg:border-r
      "
    >
      <nav id="dashboard-navigation" aria-label="Main navigation"
        className="
          flex h-full flex-row items-center justify-around

          lg:flex-col lg:justify-start lg:gap-2 lg:py-4
        "
      >
        {navigation.map(({ label, href, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href !== "/" && pathname.startsWith(`${href}/`));

          return (
            <Link
              key={href}
              href={href}
              title={label}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              className={`
                flex h-full min-w-0 flex-1 flex-col
                items-center justify-center gap-1
                border-t-3 transition-colors

                lg:h-12 lg:w-full lg:flex-none lg:flex-row
                ${expanded ? "lg:justify-start lg:gap-0" : ""}
                lg:border-t-0 lg:border-l-3

                ${
                  isActive
                    ? "border-primary bg-surface text-primary"
                    : "border-transparent text-primary hover:bg-surface-hover"
                }
              `}
            >
              <div className="grid shrink-0 place-items-center lg:w-[calc(var(--spacing-sidebar)-4px)]"><Icon aria-hidden="true" size={22} /></div>

              {expanded && <span className="text-[10px] lg:text-sm">
                {label}
              </span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}