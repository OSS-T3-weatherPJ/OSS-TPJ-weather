import { useQuery } from '@tanstack/react-query';
import { getDailyWeather } from '../services/weather';
import { useMetrics } from './useMetrics';

const HOUR_MS = 60 * 60 * 1000;

/**
 * trip: { place, startDate, endDate } | null
 * 날짜별 DayWeather 목록을 가져온다. trip이 없으면 요청하지 않는다.
 */
export function useTripWeather(trip) {
  const { metrics } = useMetrics();
  const { units } = metrics;

  return useQuery({
    queryKey: [
      'weather',
      trip?.place.latitude,
      trip?.place.longitude,
      trip?.startDate,
      trip?.endDate,
      units,
    ],
    queryFn: () =>
      getDailyWeather({
        latitude: trip.place.latitude,
        longitude: trip.place.longitude,
        startDate: trip.startDate,
        endDate: trip.endDate,
        units,
      }),
    enabled: !!trip,
    staleTime: HOUR_MS,
    gcTime: HOUR_MS,
  });
}
