import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { INDICES, REQUEST_TIMEOUT_MS, client } from './meilisearch';

describe('search client', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('aborts a request that is never answered', async () => {
    let signal: AbortSignal | undefined;
    vi.stubGlobal('fetch', (_url: unknown, init: RequestInit) => {
      signal = init.signal ?? undefined;
      return new Promise((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal?.reason));
      });
    });
    const failed = vi.fn();
    client.index(INDICES.PHILGEPS).search('').catch(failed);

    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1);
    expect(failed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);

    expect(signal?.aborted).toBe(true);
    expect(failed).toHaveBeenCalledOnce();
  });
});
