import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';

interface SoftwareGlLoopProps {
  isSoftwareGl: boolean;
}

export function SoftwareGlLoop({ isSoftwareGl }: SoftwareGlLoopProps) {
  const advance = useThree((state) => state.advance);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    if (!isSoftwareGl) return;

    let disposed = false;
    let timeoutId = 0;

    const afterDraw = (cb: () => void) => {
      const context = gl.getContext() as WebGL2RenderingContext | null;
      if (!context || typeof context.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }

      const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
      context.flush();

      const poll = () => {
        if (disposed) {
          if (sync) context.deleteSync(sync);
          return;
        }
        const status = sync ? context.getSyncParameter(sync, context.SYNC_STATUS) : context.SIGNALED;
        if (status === context.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) context.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      advance(performance.now());
      afterDraw(tick);
    };

    // Initial synchronous draw, then fenced cadence
    advance(performance.now());
    afterDraw(tick);

    return () => {
      disposed = true;
      window.clearTimeout(timeoutId);
    };
  }, [isSoftwareGl, advance, gl]);

  return null;
}
