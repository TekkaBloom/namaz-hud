import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';

type CameraState = 'off' | 'starting' | 'live';

export function useCamera(enabled: boolean) {
  const { toast } = useToast();
  const video = useRef<HTMLVideoElement>(null);
  const generation = useRef(0);
  const stream = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>('off');

  const stop = useCallback(() => {
    generation.current++;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setState('off');
  }, []);

  useEffect(() => {
    if (!enabled) {
      stop();
      return;
    }
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', stop);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, [stop, enabled]);

  async function start() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      toast({
        title: 'Camera unavailable',
        description: window.isSecureContext
          ? 'Try a browser with camera support.'
          : 'Use HTTPS or localhost for camera access.',
      });
      return;
    }

    const id = ++generation.current;
    setState('starting');
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      if (id !== generation.current) {
        next.getTracks().forEach((track) => track.stop());
        return;
      }

      stream.current = next;
      const track = next.getVideoTracks()[0];
      const node = video.current;
      if (!node || document.hidden || !track || track.readyState === 'ended') {
        stop();
        return;
      }

      track.addEventListener(
        'ended',
        () => {
          if (id === generation.current) {
            stop();
            toast({ title: 'Camera disconnected' });
          }
        },
        { once: true },
      );
      node.srcObject = next;
      await node.play();
      if (id === generation.current) setState('live');
    } catch (error) {
      if (id !== generation.current) return;
      stop();
      const name = error instanceof DOMException ? error.name : '';
      if (name === 'NotAllowedError') {
        toast({
          title: 'Camera permission needed',
          description: 'Allow camera access in your browser site settings, then tap AR Camera again.',
        });
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        toast({
          title: 'No camera found',
          description: 'Connect or enable a camera, then try again.',
        });
      } else if (name === 'NotReadableError') {
        toast({
          title: 'Camera is busy',
          description: 'Close other apps using the camera, then try again.',
        });
      } else {
        toast({
          title: 'Camera unavailable',
          description: 'The camera could not be started on this device.',
        });
      }
    }
  }

  return { video, state, toggle: state === 'off' ? start : stop };
}
