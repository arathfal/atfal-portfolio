import { Link, useRouterState } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

const navigation = [
  { label: "Overview", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Career", to: "/career" },
] as const;

export function AdminNavigation() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  function isActive(to: string) {
    return to === "/"
      ? pathname === to
      : pathname === to || pathname.startsWith(`${to}/`);
  }

  return (
    <nav className="flex items-center gap-2" aria-label="Admin navigation">
      {navigation.map((item) => {
        const active = isActive(item.to);

        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              active
                ? "bg-primary-soft text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
