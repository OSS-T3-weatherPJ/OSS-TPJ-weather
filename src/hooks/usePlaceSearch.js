import { useEffect, useState } from 'react';
import { MIN_QUERY_LENGTH, searchPlaces } from '../services/geocoding';
import { createCache } from '../utils/cache';
import { useDebouncedValue } from './useDebouncedValue';

const DEBOUNCE_MS = 300;
const DAY_MS = 24 * 60 * 60 * 1000;
const placeCache = createCache({ ttlMs: DAY_MS });

/**
 * 입력한 글자로 여행지를 검색한다. 입력이 멈추고 DEBOUNCE_MS가 지나면 요청한다.
 * 다음 결과가 올 때까지 이전 결과(places)를 그대로 둬서 목록이 깜빡이지 않게 한다.
 */
export function usePlaceSearch(text) {
  const query = useDebouncedValue(text.trim(), DEBOUNCE_MS);
  const enabled = query.length >= MIN_QUERY_LENGTH;

  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    let ignore = false;

    const loadPlaces = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await placeCache(query, () => searchPlaces(query));
        if (!ignore) setPlaces(result);
      } catch (err) {
        if (!ignore) setError(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadPlaces();
    return () => {
      ignore = true;
    };
  }, [query, enabled]);

  return { places, loading, error, enabled };
}
