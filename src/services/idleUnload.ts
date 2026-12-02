/** How long the app may stay in the background before the model is released from GPU memory. */
export const IDLE_UNLOAD_MS = 5 * 60 * 1000;

export interface IdleUnloaderOptions {
  /** Time to wait in the background before unloading. */
  delayMs: number;
  /** True while the model is in use (downloading or generating); unloading is postponed then. */
  isBusy: () => boolean;
  /** Releases the model. Failures are the caller's to log; the unloader just keeps working. */
  unload: () => Promise<void>;
}

export interface IdleUnloader {
  /** Starts the countdown, e.g. when the page becomes hidden. Restarts it if already running. */
  start(): void;
  /** Stops the countdown, e.g. when the page becomes visible again. */
  cancel(): void;
}

/**
 * Frees GPU memory after the app has been in the background for a while. The model stays in the
 * on-disk cache and reloads on next use. If the model is busy when the timer fires, the countdown
 * restarts instead of unloading mid-reply.
 */
export const createIdleUnloader = ({ delayMs, isBusy, unload }: IdleUnloaderOptions): IdleUnloader => {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const cancel = () => {
    if (timer === null) return;
    clearTimeout(timer);
    timer = null;
  };

  const start = () => {
    cancel();
    timer = setTimeout(async () => {
      timer = null;
      if (isBusy()) {
        start();
        return;
      }
      try {
        await unload();
      } catch (err) {
        console.warn('Idle unload of the local AI model failed', err);
      }
    }, delayMs);
  };

  return { start, cancel };
};
