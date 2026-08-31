import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  ScriptOnce,
  Scripts,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import { ThemeProvider } from "@/components/layout/theme-provider";
import { RouteError } from "@/components/ui/route-error";
import { RoutePending } from "@/components/ui/route-pending";
import { getSurfaceContext } from "@/lib/data.functions";
import { siteKeywords, siteUrl } from "@/lib/site";

import appCss from "../styles.css?url";

type RouterContext = {
  queryClient: QueryClient;
};

const themeScript = `(function(){try{var t=localStorage.getItem("theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){}})();`;

export const Route = createRootRouteWithContext<RouterContext>()({
  beforeLoad: () => getSurfaceContext(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      { title: "Aradea Atfal — Fullstack Developer" },
      {
        name: "description",
        content:
          "Fullstack developer portfolio with deep frontend expertise, focused on accessible interfaces, thoughtful interaction, and dependable engineering.",
      },
      { name: "keywords", content: siteKeywords.join(", ") },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_US" },
      { property: "og:site_name", content: "Aradea Atfal Portfolio" },
      {
        property: "og:title",
        content: "Aradea Atfal — Fullstack Developer",
      },
      {
        property: "og:description",
        content:
          "Clear interfaces, resilient code, and thoughtful digital experiences.",
      },
      { property: "og:image", content: `${siteUrl}/og-image.svg` },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Aradea Atfal — Fullstack Developer",
      },
      {
        name: "twitter:description",
        content:
          "Clear interfaces, resilient code, and thoughtful digital experiences.",
      },
      { name: "twitter:image", content: `${siteUrl}/og-image.svg` },
      {
        name: "theme-color",
        content: "#f8f7f4",
        media: "(prefers-color-scheme: light)",
      },
      {
        name: "theme-color",
        content: "#141312",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/images/Black%20Logo.png", type: "image/png" },
    ],
  }),
  component: Outlet,
  pendingComponent: () => <RoutePending />,
  errorComponent: ({ error, reset }) => (
    <RouteError error={error} reset={reset} />
  ),
  notFoundComponent: () => (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-5 text-center">
      <div>
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="mt-3 font-display text-4xl font-bold">
          Page not found.
        </h1>
        <p className="mt-4 text-muted-foreground">
          The page you requested does not exist.
        </p>
      </div>
    </main>
  ),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScriptOnce>{themeScript}</ScriptOnce>
        <ThemeProvider>{children}</ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
