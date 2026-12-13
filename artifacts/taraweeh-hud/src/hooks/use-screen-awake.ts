import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export function useScreenAwake() {
  const { toast } = useToast();
  const supported = !!navigator.wakeLock?.request;
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!enabled || !supported) return;
    let version = 0;
    let lock: WakeLockSentinel | undefined;

    const release = () => {
      ++version;
      const old = lock;
      lock = undefined;
      setActive(false);
      void old?.release().catch(() => {});
    };

    const request = async () => {
      if (document.hidden || lock) return;
      const id = ++version;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (id !== version || document.hidden) {
          void next.release().catch(() => {});
          return;
        }
        lock = next;
        setActive(!next.released);
        next.addEventListener(
          'release',
          () => {
            if (lock === next) {
              lock = undefined;
              setActive(false);
            }
          },
          { once: true },
        );
      } catch {
        if (id === version) {
          setEnabled(false);
          toast({
            title: 'Screen wake lock unavailable',
            description: 'Your device may still dim the screen.',
          });
        }
      }
    };

    const change = () => (document.hidden ? release() : void request());
    change();
    document.addEventListener('visibilitychange', change);
    window.addEventListener('pagehide', release);
    window.addEventListener('pageshow', change);
    return () => {
      document.removeEventListener('visibilitychange', change);
      window.removeEventListener('pagehide', release);
      window.removeEventListener('pageshow', change);
      release();
    };
  }, [enabled, supported, toast]);

  return { supported, enabled, active, toggle: () => setEnabled((value) => !value) };
}
