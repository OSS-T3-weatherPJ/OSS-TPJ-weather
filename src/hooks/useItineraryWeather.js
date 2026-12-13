import { useEffect, useState } from 'react';
import { loadTripWeather } from './useTripWeather';
import { useMetrics } from './useMetrics';

/**
 * trip: { places, startDate, endDate } | null
 * 여행지마다 전체 여행 기간의 날씨를 받는다. 일수를 어떻게 나누든 다시 조회하지 않기 위해서다.
 *
 * 과거 기록 API는 같은 IP의 동시 요청이 많으면 거절하므로 여행지를 한 곳씩 차례로 받는다.
 * loadedCount는 지금까지 받은 여행지 수로, "여행지 2/3 불러오는 중"을 보여줄 때 쓴다.
 * 구조는 useTripWeather와 같다(LAB6 UserList).
 *
 * @returns {{ daysByPlace: object[][] | null, loadedCount: number, loading: boolean, error: Error | null }}
 */
export function useItineraryWeather(trip) {
  const { metrics } = useMetrics();
  const { units } = metrics;

  const [daysByPlace, setDaysByPlace] = useState(null);
  const [loadedCount, setLoadedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!trip) return;

    let ignore = false;
    const { places, startDate, endDate } = trip;

    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      setDaysByPlace(null);
      setLoadedCount(0);
      try {
        const results = [];
        for (const place of places) {
          results.push(
            await loadTripWeather({ place, startDate, endDate }, units),
          );
          if (ignore) return;
          setLoadedCount(results.length);
        }
        setDaysByPlace(results);
      } catch (err) {
        if (!ignore) setError(err);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadWeather();
    return () => {
      ignore = true;
    };
  }, [trip, units]);

  return { daysByPlace, loadedCount, loading, error };
}
