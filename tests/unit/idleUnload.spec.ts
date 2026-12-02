import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createIdleUnloader } from '@/services/idleUnload';

const DELAY = 1000;

describe('createIdleUnloader', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (isBusy = () => false, unload = vi.fn().mockResolvedValue(undefined)) => ({
    unload,
    unloader: createIdleUnloader({ delayMs: DELAY, isBusy, unload }),
  });

  it('unloads once the delay has passed', async () => {
    const { unloader, unload } = setup();
    unloader.start();

    await vi.advanceTimersByTimeAsync(DELAY - 1);
    expect(unload).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(unload).toHaveBeenCalledOnce();
  });

  it('does not unload when cancelled before the delay', async () => {
    const { unloader, unload } = setup();
    unloader.start();
    unloader.cancel();

    await vi.advanceTimersByTimeAsync(DELAY * 2);
    expect(unload).not.toHaveBeenCalled();
  });

  it('restarts the countdown while the model is busy instead of unloading', async () => {
    let busy = true;
    const { unloader, unload } = setup(() => busy);
    unloader.start();

    await vi.advanceTimersByTimeAsync(DELAY);
    expect(unload).not.toHaveBeenCalled();

    busy = false;
    await vi.advanceTimersByTimeAsync(DELAY);
    expect(unload).toHaveBeenCalledOnce();
  });

  it('restarts the delay when started again', async () => {
    const { unloader, unload } = setup();
    unloader.start();
    await vi.advanceTimersByTimeAsync(DELAY - 100);
    unloader.start();

    await vi.advanceTimersByTimeAsync(DELAY - 100);
    expect(unload).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(100);
    expect(unload).toHaveBeenCalledOnce();
  });

  it('logs a failed unload instead of throwing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { unloader } = setup(() => false, vi.fn().mockRejectedValue(new Error('boom')));
    unloader.start();

    await vi.advanceTimersByTimeAsync(DELAY);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
