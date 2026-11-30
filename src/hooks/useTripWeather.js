import { useEffect, useState } from 'react';
import { getDailyWeather } from '../services/weather';
import { createCache } from '../utils/cache';
import { useMetrics } from './useMetrics';

const HOUR_MS = 60 * 60 * 1000;
const weatherCache = createCache({ ttlMs: HOUR_MS });

/**
 * trip: { place, startDate, endDate } | null
 * 날짜별 DayWeather 목록을 가져온다. trip이 없으면 요청하지 않는다.
 *
 * 수업 LAB6(UserList)과 같은 구조다.
 * loading / error / 데이터 세 가지 상태를 두고, useEffect cleanup에서 ignore를 켜서
 * 여행 정보가 바뀐 뒤 늦게 도착한 이전 응답은 버린다.
 */
export function useTripWeather(trip) {
  const { metrics } = useMetrics();
  const { units } = metrics;

  const [days, setDays] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!trip) return;

    let ignore = false;
    const { place, startDate, endDate } = trip;
    const key = [place.latitude, place.longitude, startDate, endDate, units].join();

    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      setDays(null);
      try {
        const result = await weatherCache(key, () =>
          getDailyWeather({
            latitude: place.latitude,
            longitude: place.longitude,
            startDate,
            endDate,
            units,
          }),
        );
        if (!ignore) setDays(result);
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

  return { days, loading, error };
}
