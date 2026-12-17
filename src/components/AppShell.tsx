import { ClientOnly, Link, useRouterState } from "@tanstack/react-router";
import { FlaskConical, Menu, Play, WifiOff } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { SourceDrawer } from "@/components/SourceDrawer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoPanel } from "@/features/demo-panel/DemoPanel";
import { useOnline } from "@/features/sessions/hooks";
import { SessionRail } from "@/features/sessions/SessionRail";
import { SESSIONS_STORAGE_KEY, useSessions } from "@/features/sessions/store";
import { useUi } from "@/features/sessions/ui-store";

function RailSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-3" aria-hidden="true">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="mt-4 h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

function ClientServices() {
  const online = useOnline();
  const announcement = useUi((state) => state.announcement);

  useEffect(() => {
    useSessions.getState().ensureSeeded();
    // Pick up changes made to the same sessions in another tab.
    const onStorage = (event: StorageEvent) => {
      if (event.key === SESSIONS_STORAGE_KEY) void useSessions.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <>
      {online ? null : (
        <p
          role="status"
          className="flex items-center justify-center gap-2 border-b border-warning-border bg-warning-subtle px-4 py-2 text-sm"
        >
          <WifiOff aria-hidden="true" className="size-4 shrink-0 text-warning" />
          You're offline. Demo conversations still work locally with sample data, and sessions and
          drafts stay in this browser.
        </p>
      )}
      <div aria-live="polite" role="log" aria-label="Assistant updates" className="sr-only">
        {announcement}
      </div>
      <SourceDrawer />
      <DemoPanel />
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [railOpen, setRailOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const setDemoPanelOpen = useUi((state) => state.setDemoPanelOpen);
  const isWelcome = pathname === "/";

  useEffect(() => setRailOpen(false), [pathname]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>
      <header
        className={`flex shrink-0 items-center justify-between gap-2 border-b bg-card ${isWelcome ? "h-20 px-3 sm:px-8 lg:px-12" : "h-14 px-2 sm:px-4"}`}
      >
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          {!isWelcome && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open conversations"
              onClick={() => setRailOpen(true)}
            >
              <Menu aria-hidden="true" />
            </Button>
          )}
          <Link to="/" className="flex min-w-0 items-center gap-2 rounded-sm px-1">
            <span
              aria-hidden="true"
              className="hidden size-7 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-xs font-bold text-brand-text sm:flex"
            >
              M
            </span>
            <span className="text-sm font-semibold tracking-[0.03em] sm:text-[15px] sm:tracking-[0.08em]">
              M.A.G.E.N.T.A.
            </span>
            <span className="hidden truncate text-[13px] text-muted-foreground md:inline">
              MSC AI Assistant
            </span>
          </Link>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isWelcome ? (
            <nav aria-label="Main navigation" className="mr-4 hidden items-center gap-6 lg:flex">
              <a
                href="#capabilities"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Capabilities
              </a>
              <a
                href="#how-it-works"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                How it works
              </a>
              <Link to="/assistant" className="text-sm font-semibold hover:text-brand-text">
                Open assistant
              </Link>
            </nav>
          ) : (
            <Link
              to="/"
              className="mr-2 hidden text-xs text-muted-foreground hover:text-foreground sm:block"
            >
              Home
            </Link>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="px-2 sm:px-3"
            aria-label="Explore demo scenarios"
            onClick={() => setDemoPanelOpen(true)}
          >
            <Play aria-hidden="true" />
            <span className="hidden sm:inline">Explore demos</span>
          </Button>
          <span className="inline-flex items-center gap-1 rounded-md border border-input px-1.5 py-1 text-[11px] leading-none font-medium whitespace-nowrap text-muted-foreground sm:px-2 sm:text-xs">
            <FlaskConical aria-hidden="true" className="size-3.5 shrink-0" />
            <span>
              Demo<span className="hidden sm:inline"> – sample data</span>
            </span>
          </span>
          <ThemeToggle />
        </div>
      </header>

      <ClientOnly fallback={null}>
        <ClientServices />
      </ClientOnly>

      <div className="flex min-h-0 flex-1">
        {!isWelcome && (
          <aside
            aria-label="Sessions and history"
            className="hidden w-72 shrink-0 border-r bg-surface lg:block"
          >
            <ClientOnly fallback={<RailSkeleton />}>
              <SessionRail />
            </ClientOnly>
          </aside>
        )}
        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 overflow-hidden focus:outline-hidden"
        >
          {children}
        </main>
      </div>

      <Sheet open={railOpen} onOpenChange={setRailOpen}>
        <SheetContent side="left" className="w-[85%] max-w-xs bg-surface p-0 pt-10">
          <SheetTitle className="sr-only">Sessions and history</SheetTitle>
          <SheetDescription className="sr-only">
            Start a new conversation or open an earlier one.
          </SheetDescription>
          <SessionRail onNavigate={() => setRailOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-10 sm:px-6" aria-busy="true">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="mt-4 h-16 w-full" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}
