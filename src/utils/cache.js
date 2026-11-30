/**
 * key별로 loader()가 돌려준 Promise를 ttlMs 동안 기억하는 메모리 캐시.
 * - 같은 key를 동시에 여러 번 요청해도 loader는 한 번만 부른다.
 *   (개발 모드 StrictMode에서 useEffect가 두 번 실행될 때도 요청이 한 번만 나간다.)
 * - 실패한 결과는 기억하지 않아서 다음에 다시 시도할 수 있다.
 * - maxEntries를 넘으면 가장 오래된 항목부터 지운다.
 */
export function createCache({ ttlMs, maxEntries = 100, now = Date.now }) {
  const entries = new Map();

  return function cached(key, loader) {
    const entry = entries.get(key);
    if (entry && now() - entry.savedAt < ttlMs) return entry.promise;

    const promise = loader();
    entries.delete(key);
    entries.set(key, { promise, savedAt: now() });
    if (entries.size > maxEntries) {
      entries.delete(entries.keys().next().value);
    }

    promise.catch(() => {
      if (entries.get(key)?.promise === promise) entries.delete(key);
    });
    return promise;
  };
}
