import { describe, expect, it, vi } from 'vitest';
import { retry, settleWithConcurrency, sleep } from './async';

describe('settleWithConcurrency', () => {
  it('동시에 limit개까지만 실행하고 입력 순서대로 결과를 돌려준다', async () => {
    let running = 0;
    let maxRunning = 0;
    const task = async (n) => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await sleep(5 - n); // 늦게 시작한 작업이 먼저 끝나도 순서는 유지돼야 한다
      running--;
      if (n === 2) throw new Error('fail 2');
      return n * 10;
    };

    const results = await settleWithConcurrency([0, 1, 2, 3, 4], 2, task);

    expect(maxRunning).toBe(2);
    expect(results.map((r) => r.status)).toEqual([
      'fulfilled',
      'fulfilled',
      'rejected',
      'fulfilled',
      'fulfilled',
    ]);
    expect(results[3].value).toBe(30);
    expect(results[2].reason.message).toBe('fail 2');
  });

  it('빈 목록은 빈 결과를 돌려준다', async () => {
    expect(await settleWithConcurrency([], 3, vi.fn())).toEqual([]);
  });
});

describe('retry', () => {
  const tooMany = Object.assign(new Error('429'), { response: { status: 429 } });
  const options = {
    retries: 2,
    delayMs: 0,
    shouldRetry: (error) => error.response?.status === 429,
  };

  it('다시 시도할 오류면 성공할 때까지 다시 시도한다', async () => {
    const request = vi
      .fn()
      .mockRejectedValueOnce(tooMany)
      .mockRejectedValueOnce(tooMany)
      .mockResolvedValue('ok');

    await expect(retry(request, options)).resolves.toBe('ok');
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('다시 시도 횟수를 넘기면 마지막 오류를 낸다', async () => {
    const request = vi.fn().mockRejectedValue(tooMany);

    await expect(retry(request, options)).rejects.toBe(tooMany);
    expect(request).toHaveBeenCalledTimes(3);
  });

  it('다시 시도할 오류가 아니면 바로 오류를 낸다', async () => {
    const request = vi.fn().mockRejectedValue(new Error('network'));

    await expect(retry(request, options)).rejects.toThrow('network');
    expect(request).toHaveBeenCalledTimes(1);
  });
});
