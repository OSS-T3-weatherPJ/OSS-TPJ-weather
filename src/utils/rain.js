import { RAINY_PROBABILITY_THRESHOLD } from '../constants';

/**
 * 비 올 확률이 기준(RAINY_PROBABILITY_THRESHOLD) 이상이면 비 오는 날이다.
 * 확률 값이 없으면(null) 비 오지 않는 날로 본다.
 */
export function isRainyDay(day) {
  return (day.precipitationProbability ?? 0) >= RAINY_PROBABILITY_THRESHOLD;
}

/** total일 중 rainy일의 비율(%)을 반올림한 값. 화면에 보이는 비율과 추천 판단에 같이 쓴다. */
export function rainyPercent(rainy, total) {
  return total ? Math.round((rainy / total) * 100) : 0;
}

/**
 * 여행 기간의 비 오는 날 수와 비율.
 * @returns {{ total: number, rainy: number, percent: number }} percent는 반올림한 %
 */
export function summarizeRain(days) {
  const rainy = days.filter(isRainyDay).length;
  return {
    total: days.length,
    rainy,
    percent: rainyPercent(rainy, days.length),
  };
}
