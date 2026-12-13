import { useEffect, useState } from 'react';
import { getDailyWeather } from '../services/weather';
import { createCache } from '../utils/cache';
import { useMetrics } from './useMetrics';

const HOUR_MS = 60 * 60 * 1000;
const weatherCache = createCache({ ttlMs: HOUR_MS });

/**
 * 한 여행지의 기간 날씨를 받는다. 같은 여행지·기간·단위는 1시간 동안 저장해 둔 값을 다시 쓴다.
 * 여러 여행지 일정(useItineraryWeather)도 같은 저장소를 써서, 여행지를 더해도 이미 받은 곳은 다시 받지 않는다.
 */
export function loadTripWeather({ place, startDate, endDate }, units) {
  const key = [place.latitude, place.longitude, startDate, endDate, units].join();
  return weatherCache(key, () =>
    getDailyWeather({
      latitude: place.latitude,
      longitude: place.longitude,
      startDate,
      endDate,
      units,
    }),
  );
}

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

    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      setDays(null);
      try {
        const result = await loadTripWeather(trip, units);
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
