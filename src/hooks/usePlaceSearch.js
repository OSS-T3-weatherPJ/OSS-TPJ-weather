import { useEffect, useState } from 'react';
import { MIN_QUERY_LENGTH, searchPlaces } from '../services/geocoding';
import { createCache } from '../utils/cache';
import { useDebouncedValue } from './useDebouncedValue';

const DEBOUNCE_MS = 300;
const DAY_MS = 24 * 60 * 60 * 1000;
const placeCache = createCache({ ttlMs: DAY_MS });

/**
 * 고른 나라(countryCode) 안에서 입력한 글자로 지역을 검색한다. 입력이 멈추고 DEBOUNCE_MS가 지나면 요청한다.
 * 나라를 고르기 전에는 검색하지 않는다.
 * 다음 결과가 올 때까지 이전 결과(places)를 그대로 둬서 목록이 깜빡이지 않게 한다.
 */
export function usePlaceSearch(text, countryCode) {
  const query = useDebouncedValue(text.trim(), DEBOUNCE_MS);
  const enabled = !!countryCode && query.length >= MIN_QUERY_LENGTH;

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
        // 같은 글자라도 나라마다 결과가 다르므로 나라 코드까지 넣어 저장한다.
        const result = await placeCache(`${countryCode}:${query}`, () =>
          searchPlaces(query, countryCode),
        );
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
  }, [query, countryCode, enabled]);

  return { places, loading, error, enabled };
}
