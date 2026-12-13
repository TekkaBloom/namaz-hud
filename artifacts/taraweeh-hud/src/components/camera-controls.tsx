import { useEffect, useId, useState } from 'react';
import { Camera, CameraOff, SlidersHorizontal, X } from 'lucide-react';
import type { useCamera } from '@/hooks/use-camera';

export function CameraControls({
  camera,
  brightness,
  opacity,
  onBrightness,
  onOpacity,
}: {
  camera: ReturnType<typeof useCamera>;
  brightness: number;
  opacity: number;
  onBrightness: (n: number) => void;
  onOpacity: (n: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const live = camera.state === 'live';
  const starting = camera.state === 'starting';

  useEffect(() => {
    if (!live) setOpen(false);
  }, [live]);

  const label = starting ? 'Cancel camera' : live ? 'Stop camera' : 'Start AR camera';

  return (
    <div className="camera-controls relative flex items-center gap-1.5">
      <button
        type="button"
        data-testid="button-camera"
        aria-label={label}
        aria-pressed={camera.state !== 'off'}
        title={label}
        onClick={camera.toggle}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors duration-500 ${
          live
            ? 'border-accent/70 bg-accent/15 text-accent'
            : starting
              ? 'border-primary/60 bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
        }`}
      >
        {live || starting ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
        {live && <span className="h-1.5 w-1.5 rounded-full bg-accent breathe" />}
        <span>{starting ? 'Cancel' : 'AR'}</span>
        {!starting && <span className="hidden lg:inline">Camera</span>}
      </button>
      {live && (
        <button
          type="button"
          data-testid="button-camera-settings"
          aria-label="Camera and HUD overlay settings"
          aria-expanded={open}
          title="Camera and HUD overlay settings"
          onClick={() => setOpen((value) => !value)}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-500 ${
            open
              ? 'border-primary text-primary bg-primary/15'
              : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>
      )}
      {live && open && (
        <div data-testid="camera-panel" className="camera-panel absolute right-0 top-[calc(100%+0.55rem)] z-50 w-[min(280px,calc(100vw-24px))] max-h-[min(330px,calc(100dvh-80px))] overflow-auto rounded-2xl border border-border/85 bg-background/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">Camera overlay</span>
            <button
              type="button"
              aria-label="Close camera settings"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-4">
            <label htmlFor={`${id}-brightness`} className="block text-xs font-medium text-foreground">
              <span className="mb-1.5 flex items-center justify-between gap-3">
                Camera brightness
                <span className="font-mono text-muted-foreground">{brightness}%</span>
              </span>
              <input
                id={`${id}-brightness`}
                data-testid="camera-brightness"
                type="range"
                min="25"
                max="125"
                step="5"
                value={brightness}
                onChange={(event) => onBrightness(Number(event.target.value))}
                className="w-full accent-[hsl(var(--primary))]"
              />
            </label>
            <label htmlFor={`${id}-opacity`} className="block text-xs font-medium text-foreground">
              <span className="mb-1.5 flex items-center justify-between gap-3">
                HUD opacity
                <span className="font-mono text-muted-foreground">{opacity}%</span>
              </span>
              <input
                id={`${id}-opacity`}
                data-testid="hud-opacity"
                type="range"
                min="35"
                max="95"
                step="5"
                value={opacity}
                onChange={(event) => onOpacity(Number(event.target.value))}
                className="w-full accent-[hsl(var(--primary))]"
              />
            </label>
            <p className="border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
              Camera stays on this device. No recording or sharing.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
