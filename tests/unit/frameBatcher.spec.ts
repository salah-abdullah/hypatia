import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createFrameBatcher } from '@/utils/frameBatcher';

describe('createFrameBatcher', () => {
  // Manual frame loop so tests decide when a "frame" happens.
  let frames: Map<number, FrameRequestCallback>;
  let nextId: number;
  const runFrame = () => {
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach(cb => cb(0));
  };

  beforeEach(() => {
    frames = new Map();
    nextId = 1;
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.set(nextId, cb);
      return nextId++;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('applies only the latest value once per frame', () => {
    const apply = vi.fn();
    const batcher = createFrameBatcher<string>(apply);

    batcher.push('a');
    batcher.push('ab');
    batcher.push('abc');
    expect(apply).not.toHaveBeenCalled();

    runFrame();
    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply).toHaveBeenCalledWith('abc');
  });

  it('schedules a new frame for values pushed after a frame ran', () => {
    const apply = vi.fn();
    const batcher = createFrameBatcher<number>(apply);

    batcher.push(1);
    runFrame();
    batcher.push(2);
    runFrame();

    expect(apply.mock.calls).toEqual([[1], [2]]);
  });

  it('flush applies the waiting value immediately and cancels the frame', () => {
    const apply = vi.fn();
    const batcher = createFrameBatcher<string>(apply);

    batcher.push('last');
    batcher.flush();
    expect(apply).toHaveBeenCalledWith('last');

    runFrame();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it('flush without a waiting value does nothing', () => {
    const apply = vi.fn();
    createFrameBatcher<string>(apply).flush();
    expect(apply).not.toHaveBeenCalled();
  });
});
