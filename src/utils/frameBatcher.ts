/** Collects values and hands only the latest one to `apply`, at most once per animation frame. */
export interface FrameBatcher<T> {
  /** Remembers `value` and schedules `apply` for the next frame; a value already waiting is replaced. */
  push(value: T): void;
  /** Applies the waiting value immediately (if any) and cancels the scheduled frame. */
  flush(): void;
}

/**
 * Coalesces rapid updates (such as streamed LLM tokens) so the UI re-renders at most once per frame
 * instead of once per update. Always call `flush()` when the burst ends so the last value is not lost.
 */
export const createFrameBatcher = <T>(apply: (value: T) => void): FrameBatcher<T> => {
  let pending: { value: T } | null = null;
  let frameId: number | null = null;

  const run = () => {
    frameId = null;
    if (!pending) return;
    const { value } = pending;
    pending = null;
    apply(value);
  };

  return {
    push(value) {
      pending = { value };
      if (frameId === null) frameId = requestAnimationFrame(run);
    },
    flush() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
      run();
    },
  };
};
