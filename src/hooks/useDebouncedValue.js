import { useEffect, useState } from 'react';

/** value가 delay(ms) 동안 바뀌지 않으면 그 값을 돌려준다. */
export function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
