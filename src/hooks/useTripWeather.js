import { useEffect, useState } from 'react';
import {
  MAX_DAYS_AHEAD,
  RECOMMENDATION_WINDOW_DAYS,
} from '../constants';
import { getDailyWeather } from '../services/weather';
import { createCache } from '../utils/cache';
import { addDays, todayISO } from '../utils/date';
import { useMetrics } from './useMetrics';

const HOUR_MS = 60 * 60 * 1000;
const weatherCache = createCache({ ttlMs: HOUR_MS });

/**
 * 여행 기간과 대체 기간 계산에 필요한 주변 날짜의 날씨를 가져온다.
 * days는 선택한 여행 기간, recommendationDays는 추천 계산용 전체 범위다.
 */
export function useTripWeather(trip) {
  const { metrics } = useMetrics();
  const { units } = metrics;

  const [weatherDays, setWeatherDays] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!trip) return;

    let ignore = false;
    const { place, startDate, endDate } = trip;
    const today = todayISO();
    const lastAllowedDate = addDays(today, MAX_DAYS_AHEAD);
    const proposedStartDate = addDays(
      startDate,
      -RECOMMENDATION_WINDOW_DAYS,
    );
    const proposedEndDate = addDays(
      endDate,
      RECOMMENDATION_WINDOW_DAYS,
    );
    const searchStartDate =
      proposedStartDate < today ? today : proposedStartDate;
    const searchEndDate =
      proposedEndDate > lastAllowedDate
        ? lastAllowedDate
        : proposedEndDate;

    const key = [
      place.latitude,
      place.longitude,
      searchStartDate,
      searchEndDate,
      units,
    ].join();

    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      setWeatherDays(null);

      try {
        const result = await weatherCache(key, () =>
          getDailyWeather({
            latitude: place.latitude,
            longitude: place.longitude,
            startDate: searchStartDate,
            endDate: searchEndDate,
            units,
          }),
        );

        if (!ignore) setWeatherDays(result);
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

  const days = weatherDays
    ? weatherDays.filter(
        (day) => day.date >= trip?.startDate && day.date <= trip?.endDate,
      )
    : null;

  return {
    days,
    recommendationDays: weatherDays,
    loading,
    error,
  };
}