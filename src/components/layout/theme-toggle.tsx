"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "./theme-provider";

export function ThemeToggle() {
  const { mounted, resolvedTheme, setTheme } = useTheme();

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      className="inline-flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={
        mounted
          ? `Switch to ${isDark ? "light" : "dark"} mode`
          : "Toggle color theme"
      }
    >
      {mounted ? (
        isDark ? (
          <Sun aria-hidden="true" className="size-4.5" />
        ) : (
          <Moon aria-hidden="true" className="size-4.5" />
        )
      ) : (
        <span className="size-4.5" aria-hidden="true" />
      )}
    </button>
  );
}
