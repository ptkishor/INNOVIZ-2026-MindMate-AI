import { Outlet, Link, createRootRoute, HeadContent, Scripts, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { Sidebar } from "../components/Sidebar";
import { AuthProvider, useAuth } from "../integrations/supabase/AuthContext";

import appCss from "../styles.css?url";
import mindmateIcon from "../assets/mindmate-icon.svg?url";

const PUBLIC_ROUTES = ["/auth", "/"];

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "MindMate AI" },
      { name: "description", content: "AI-powered student platform for smart studying and mental wellness" },
      { property: "og:site_name", content: "MindMate AI" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: mindmateIcon },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:image", content: mindmateIcon },
      { name: "theme-color", content: "#6366f1" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: mindmateIcon },
      { rel: "shortcut icon", href: mindmateIcon },
      { rel: "apple-touch-icon", href: mindmateIcon },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ProtectedShell() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Only /auth is truly sidebar-free for everyone
  const isAuthPage = location.pathname === "/auth";

  useEffect(() => {
    if (loading) return;
    // Redirect unauthenticated users away from protected routes
    if (!user && !isAuthPage && location.pathname !== "/") {
      navigate({ to: "/auth" });
    }
  }, [user, loading, isAuthPage, navigate, location.pathname]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // /auth page — no sidebar, no layout wrapper
  if (isAuthPage) return <Outlet />;

  // Guest on landing page — no sidebar (LandingPage component renders itself)
  if (!user) return <Outlet />;

  // Authenticated users — full layout with sidebar on ALL routes
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 min-w-0 md:pl-64 pt-14 md:pt-0 pb-16 md:pb-0">
        <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}


function RootComponent() {
  return (
    <AuthProvider>
      <ProtectedShell />
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}
