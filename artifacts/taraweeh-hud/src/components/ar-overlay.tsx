import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CameraOff, Settings, X } from 'lucide-react';
import type { QuranVerse } from '@workspace/api-client-react';
import type { useCamera } from '@/hooks/use-camera';
import type { HudTextScale } from '@/components/verse-display';

export type ArContent = {
  verse?: QuranVerse | null;
  avatar: ReactNode;
  actions?: ReactNode;
  status?: string;
  rtl?: boolean;
  textScale?: HudTextScale;
  activeLabel?: string;
};

export function ArOverlay({
  content,
  camera,
  brightness,
  opacity,
  onBrightness,
  onOpacity,
}: {
  content: ArContent;
  camera: ReturnType<typeof useCamera>;
  brightness: number;
  opacity: number;
  onBrightness: (n: number) => void;
  onOpacity: (n: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'translation' | 'transliteration'>(() =>
    localStorage.getItem('noor-ar-reading') === 'transliteration' ? 'transliteration' : 'translation',
  );
  const id = useId();
  const tools = useRef<HTMLDivElement>(null);
  const { verse, avatar, actions, status, rtl, textScale = 'md', activeLabel } = content;
  const phonetic = !!verse?.transliteration && (mode === 'transliteration' || !verse.translation);
  const secondary = phonetic ? verse?.transliteration : verse?.translation;
  const transliterationMissing = mode === 'transliteration' && !verse?.transliteration && !!verse?.translation;

  useEffect(() => {
    if (!open) return;
    const pointer = (event: PointerEvent) => {
      if (!tools.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', pointer);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  const chooseMode = (next: 'translation' | 'transliteration') => {
    setMode(next);
    localStorage.setItem('noor-ar-reading', next);
  };

  return (
    <div className="ar-stage" data-testid="ar-stage">
      {avatar}
      <section
        className={`ar-caption ar-scale-${textScale}`}
        data-testid="ar-caption"
        key={verse?.verseKey ?? 'empty'}
        tabIndex={0}
        aria-live="polite"
        aria-atomic="true"
      >
        {verse && (
          <>
            <p data-testid="text-arabic" lang="ar" dir="rtl" className="ar-arabic font-arabic">
              {verse.textUthmani}
            </p>
            {secondary && (
              <p
                className={phonetic ? 'ar-phonetic' : 'ar-translation'}
                dir={!phonetic && rtl ? 'rtl' : 'auto'}
                data-testid={phonetic ? 'text-transliteration' : 'text-translation'}
              >
                {secondary}
              </p>
            )}
          </>
        )}
        {status && (
          <p role="status" className="ar-status">
            {status}
          </p>
        )}
      </section>
      <div className="ar-tools" ref={tools}>
        <button
          type="button"
          data-testid="button-camera-settings"
          aria-label={activeLabel ? `AR settings, ${activeLabel}` : "AR settings"}
          aria-expanded={open}
          title="AR settings"
          onClick={() => setOpen((value) => !value)}
          className="ar-gear"
        >
          {open ? <X className="h-5 w-5" /> : <Settings className="h-5 w-5" />}
          {activeLabel && <span aria-hidden="true" className="ar-activity-dot" />}
          {activeLabel && <span className="sr-only">{activeLabel}</span>}
        </button>
        {open && (
          <div className="ar-panel" data-testid="camera-panel" role="dialog" aria-label="AR settings">
            <button type="button" data-testid="button-camera" className="ar-stop" onClick={camera.toggle}>
              <CameraOff className="h-4 w-4" /> Stop camera
            </button>
            <div className="ar-panel-row">
              <span>Reading</span>
              <div className="ar-segmented" role="group" aria-label="Secondary reading text">
                <button
                  type="button"
                  data-testid="button-ar-translation"
                  aria-pressed={mode === 'translation'}
                  onClick={() => chooseMode('translation')}
                >
                  Translation
                </button>
                <button
                  type="button"
                  data-testid="button-ar-transliteration"
                  aria-pressed={mode === 'transliteration'}
                  onClick={() => chooseMode('transliteration')}
                >
                  Transliteration
                </button>
              </div>
            </div>
            {transliterationMissing && (
              <p className="ar-hint" data-testid="text-ar-transliteration-missing">
                No transliteration for this ayah; showing translation.
              </p>
            )}
            <label htmlFor={`${id}-brightness`} className="ar-slider">
              <span>
                Camera brightness <b>{brightness}%</b>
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
              />
            </label>
            <label htmlFor={`${id}-opacity`} className="ar-slider">
              <span>
                HUD opacity <b>{opacity}%</b>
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
              />
            </label>
            {actions && <div className="ar-actions">{actions}</div>}
            <p className="ar-privacy">Camera stays on this device. No recording or sharing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
