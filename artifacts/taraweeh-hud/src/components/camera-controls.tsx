import { Camera, CameraOff } from 'lucide-react';
import type { useCamera } from '@/hooks/use-camera';

export function CameraControls({ camera }: { camera: ReturnType<typeof useCamera> }) {
  const starting = camera.state === 'starting';
  const label = starting ? 'Cancel camera' : 'Start AR camera';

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
          starting
            ? 'border-primary/60 bg-primary/10 text-primary'
            : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
        }`}
      >
        {starting ? <CameraOff className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
        <span>{starting ? 'Cancel' : 'AR'}</span>
        {!starting && <span className="hidden lg:inline">Camera</span>}
      </button>
    </div>
  );
}
