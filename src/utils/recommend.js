import {
  MAX_DAYS_AHEAD,
  MAX_TRIP_DAYS,
  RAINY_DAYS_RATIO_THRESHOLD,
  RAINY_PROBABILITY_THRESHOLD,
  RECOMMENDATION_WINDOW_DAYS,
} from '../constants';
import { addDays, diffDays, eachDay, todayISO } from './date';

function countRainyDays(days) {
  let rainyDays = 0;

  for (const day of days) {
    const probability = day?.precipitationProbability;

    if (
      !Number.isFinite(probability) ||
      probability < 0 ||
      probability > 100
    ) {
      return null;
    }

    if (probability >= RAINY_PROBABILITY_THRESHOLD) rainyDays++;
  }

  return rainyDays;
}

/**
 * 여행 기간에 비 오는 날이 많으면 앞뒤로 가장 가까운 대체 기간 하나를 찾는다.
 * 필요한 날씨 데이터가 부족하면 null을 돌려준다.
 */
export function recommendPeriod(days, trip, today = todayISO()) {
  if (
    !Array.isArray(days) ||
    !trip?.startDate ||
    !trip?.endDate
  ) {
    return null;
  }

  const { startDate, endDate } = trip;
  const tripLength = diffDays(startDate, endDate) + 1;

  if (tripLength < 1 || tripLength > MAX_TRIP_DAYS) return null;

  const dayByDate = new Map(days.map((day) => [day.date, day]));
  const originalDays = eachDay(startDate, endDate).map((date) =>
    dayByDate.get(date),
  );
  const rainyDays = countRainyDays(originalDays);

  if (rainyDays === null) return null;

  const rainyRatio = rainyDays / tripLength;
  const needsRecommendation =
    rainyRatio >= RAINY_DAYS_RATIO_THRESHOLD;

  if (!needsRecommendation) {
    return {
      rainyDays,
      rainyRatio,
      tripDays: tripLength,
      needsRecommendation: false,
      recommendation: null,
    };
  }

  const firstAllowedDate = today;
  const lastAllowedDate = addDays(today, MAX_DAYS_AHEAD);

  for (
    let distance = 1;
    distance <= RECOMMENDATION_WINDOW_DAYS;
    distance++
  ) {
    const possibleStarts = [
      addDays(startDate, -distance),
      addDays(startDate, distance),
    ];

    for (const candidateStart of possibleStarts) {
      const candidateEnd = addDays(candidateStart, tripLength - 1);

      if (
        candidateStart < firstAllowedDate ||
        candidateEnd > lastAllowedDate
      ) {
        continue;
      }

      const candidateDays = eachDay(candidateStart, candidateEnd).map(
        (date) => dayByDate.get(date),
      );
      const candidateRainyDays = countRainyDays(candidateDays);

      if (
        candidateRainyDays !== null &&
        candidateRainyDays / tripLength <
          RAINY_DAYS_RATIO_THRESHOLD
      ) {
        return {
          rainyDays,
          rainyRatio,
          tripDays: tripLength,
          needsRecommendation: true,
          recommendation: {
            startDate: candidateStart,
            endDate: candidateEnd,
            rainyDays: candidateRainyDays,
            distance,
            days: candidateDays,
          },
        };
      }
    }
  }

  return {
    rainyDays,
    rainyRatio,
    tripDays: tripLength,
    needsRecommendation: true,
    recommendation: null,
  };
}