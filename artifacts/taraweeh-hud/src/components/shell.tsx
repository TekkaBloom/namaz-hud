import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetQuranApiStatus } from "@workspace/api-client-react";
import { BookMarked, Moon, Users } from "lucide-react";
import { CameraControls } from "@/components/camera-controls";
import { ArOverlay, type ArContent } from "@/components/ar-overlay";
import { useCamera } from "@/hooks/use-camera";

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

export function Shell({
  children,
  hideChrome = false,
  ar,
  media,
}: {
  children: ReactNode;
  hideChrome?: boolean;
  ar?: ArContent;
  media?: ReactNode;
}) {
  const [loc] = useLocation();
  const cameraEnabled = !!ar;
  const camera = useCamera(cameraEnabled);
  const [brightness, setBrightness] = useState(90);
  const [opacity, setOpacity] = useState(65);
  const live = cameraEnabled && camera.state === "live";
  const cameraControls = cameraEnabled && !live ? <CameraControls camera={camera} /> : null;

  return (
    <div
      className={live ? "fixed inset-0 isolate overflow-hidden" : "min-h-[100dvh] flex flex-col isolate"}
      data-camera={live ? "live" : undefined}
      style={{ "--hud-alpha": opacity / 100 } as CSSProperties}
    >
      {cameraEnabled && (
        <div aria-hidden="true" className={`fixed inset-0 -z-10 pointer-events-none ${live ? "" : "invisible"}`}>
          <video
            data-testid="camera-preview"
            ref={camera.video}
            playsInline
            muted
            autoPlay
            disablePictureInPicture
            className="h-full w-full object-cover"
            style={{ filter: `brightness(${brightness}%)` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
        </div>
      )}
      {!hideChrome && !live && (
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-2 sm:px-4 md:px-8 h-16 flex items-center gap-2 sm:gap-4">
            <Link href="/" data-testid="link-home" className="flex items-baseline gap-1.5 shrink-0">
              <span className="font-display text-2xl text-primary lantern-glow">Noor</span>
              <span className="hidden min-[420px]:inline font-mono text-[10px] tracking-[0.3em] text-muted-foreground">HUD</span>
            </Link>
            <div className="ml-auto flex min-w-0 items-center gap-1.5 sm:gap-3">
              {cameraControls}
              <nav className="flex gap-0.5 sm:gap-1">
                {NAV.map((n) => {
                  const active = n.href === "/" ? loc === "/" : loc.startsWith(n.href);
                  return (
                    <Link key={n.href} href={n.href} data-testid={`link-nav-${n.label.toLowerCase().replace(/\s/g, "-")}`} aria-label={n.label}
                      className={`flex items-center gap-2 rounded-full px-2 sm:px-3 py-1.5 text-xs sm:text-sm transition-colors duration-500 ${active ? "bg-primary/12 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                      <n.icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{n.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </header>
      )}
      {hideChrome && cameraEnabled && !live && (
        <div className="fixed right-3 top-3 z-50 max-w-[calc(100vw-24px)] rounded-full bg-background/85 p-1">
          {cameraControls}
        </div>
      )}
      {media}
      {live && ar ? (
        <ArOverlay
          content={ar}
          camera={camera}
          brightness={brightness}
          opacity={opacity}
          onBrightness={setBrightness}
          onOpacity={setOpacity}
        />
      ) : (
        <main className={`flex-1 ${hideChrome && cameraEnabled ? "pt-14" : ""}`}>{children}</main>
      )}
      {!hideChrome && !live && (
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
