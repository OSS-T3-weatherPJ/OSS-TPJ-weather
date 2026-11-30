import { describe, expect, it, vi } from 'vitest';
import { createCache } from './cache';

describe('createCache', () => {
  it('ttl 안에서는 같은 key의 loader를 다시 부르지 않는다', async () => {
    let time = 0;
    const cached = createCache({ ttlMs: 1000, now: () => time });
    const loader = vi.fn().mockResolvedValue('data');

    await cached('a', loader);
    time = 999;
    await expect(cached('a', loader)).resolves.toBe('data');
    expect(loader).toHaveBeenCalledTimes(1);

    time = 1000;
    await cached('a', loader);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('동시에 같은 key를 요청하면 loader를 한 번만 부른다', async () => {
    const cached = createCache({ ttlMs: 1000 });
    const loader = vi.fn().mockResolvedValue('data');

    await Promise.all([cached('a', loader), cached('a', loader)]);

    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('실패한 결과는 기억하지 않는다', async () => {
    const cached = createCache({ ttlMs: 1000 });
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue('data');

    await expect(cached('a', loader)).rejects.toThrow('network');
    await expect(cached('a', loader)).resolves.toBe('data');
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('maxEntries를 넘으면 가장 오래된 항목을 지운다', async () => {
    const cached = createCache({ ttlMs: 1000, maxEntries: 2 });
    const loader = vi.fn().mockResolvedValue('data');

    await cached('a', loader);
    await cached('b', loader);
    await cached('c', loader); // 'a'가 지워진다
    await cached('a', loader);

    expect(loader).toHaveBeenCalledTimes(4);
  });
});
