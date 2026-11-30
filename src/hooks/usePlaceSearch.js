import { useQuery } from '@tanstack/react-query';
import { MIN_QUERY_LENGTH, searchPlaces } from '../services/geocoding';
import { useDebouncedValue } from './useDebouncedValue';

const DEBOUNCE_MS = 300;
const DAY_MS = 24 * 60 * 60 * 1000;

export function usePlaceSearch(text) {
  const query = useDebouncedValue(text.trim(), DEBOUNCE_MS);
  const enabled = query.length >= MIN_QUERY_LENGTH;

  const result = useQuery({
    queryKey: ['places', query],
    queryFn: () => searchPlaces(query),
    enabled,
    staleTime: DAY_MS,
    // 다음 검색 결과가 올 때까지 이전 결과를 보여줘서 목록이 깜빡이지 않게 한다.
    placeholderData: (previous) => previous,
  });

  return { ...result, query, enabled };
}
