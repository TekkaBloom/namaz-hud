import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetQuranApiStatus } from "@workspace/api-client-react";
import { BookMarked, Moon, Users } from "lucide-react";

const NAV = [
  { href: "/", label: "Live HUD", icon: Moon },
  { href: "/rooms", label: "Masjid Rooms", icon: Users },
  { href: "/bookmarks", label: "Saved", icon: BookMarked },
];

export function ApiAttribution({ compact = false }: { compact?: boolean }) {
  const { data, isLoading, isError } = useGetQuranApiStatus();
  const ok = !!data?.connected && !isError;
  return (
    <div data-testid="status-quran-api" className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${isLoading ? "bg-muted-foreground breathe" : ok ? "bg-accent" : "bg-destructive"}`} />
      {isLoading ? "Reaching Quran Foundation…" : data ? (
        <span>
          {data.provider} {compact ? "" : `· ${data.authMode} · ${data.translationSource} · ${data.reciter}`}
          {!ok && " · offline"}
        </span>
      ) : "Quran Foundation API unreachable"}
    </div>
  );
}

export function Shell({ children, hideChrome = false }: { children: ReactNode; hideChrome?: boolean }) {
  const [loc] = useLocation();
  return (
    <div className="min-h-[100dvh] flex flex-col">
      {!hideChrome && (
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-4 md:px-8 h-16 flex items-center gap-6">
            <Link href="/" data-testid="link-home" className="flex items-baseline gap-2 shrink-0">
              <span className="font-display text-2xl text-primary lantern-glow">Noor</span>
              <span className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground">HUD</span>
            </Link>
            <nav className="flex gap-1 ml-auto">
              {NAV.map((n) => {
                const active = n.href === "/" ? loc === "/" : loc.startsWith(n.href);
                return (
                  <Link key={n.href} href={n.href} data-testid={`link-nav-${n.label.toLowerCase().replace(/\s/g, "-")}`}
                    className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors duration-500 ${active ? "bg-primary/12 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                    <n.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{n.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>
      )}
      <main className="flex-1">{children}</main>
      {!hideChrome && (
        <footer className="border-t border-border/50 py-5">
          <div className="mx-auto max-w-6xl px-4 md:px-8 flex flex-col sm:flex-row gap-2 justify-between">
            <ApiAttribution />
            <span className="text-[11px] text-muted-foreground font-mono">Verse text and audio via Quran Foundation Content API</span>
          </div>
        </footer>
      )}
    </div>
  );
}
