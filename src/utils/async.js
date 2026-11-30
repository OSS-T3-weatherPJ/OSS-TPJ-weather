export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * items를 최대 limit개씩 동시에 처리한다.
 * 결과는 Promise.allSettled와 같은 형태이고 입력 순서를 지킨다.
 */
export async function settleWithConcurrency(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = { status: 'fulfilled', value: await task(items[index]) };
      } catch (reason) {
        results[index] = { status: 'rejected', reason };
      }
    }
  }

  const workerCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workerCount }, worker));
  return results;
}

/**
 * shouldRetry(error)가 참이면 delayMs × 시도 횟수만큼 기다렸다가 다시 시도한다.
 */
export async function retry(request, { retries, delayMs, shouldRetry }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      if (attempt > retries || !shouldRetry(error)) throw error;
      await sleep(delayMs * attempt);
    }
  }
}
