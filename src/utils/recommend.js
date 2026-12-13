import {
  MAX_DAYS_AHEAD,
  RAINY_TRIP_PERCENT,
  RECOMMEND_COUNT,
  RECOMMEND_RANGE_DAYS,
} from '../constants';
import { addDays, diffDays, todayISO } from './date';
import { isRainyDay, rainyPercent, summarizeRain } from './rain';

/**
 * 대체 기간을 찾으려고 날씨를 받을 범위: 시작일 - 14일 ~ 종료일 + 14일.
 * 오늘 이전과 오늘부터 365일 뒤 이후는 자른다.
 * 자르지 않으면 추천 기간의 [이 기간으로 보기]를 눌렀을 때 주소 검사에 걸린다.
 *
 * @returns {{ startDate: string, endDate: string }}
 */
export function searchRange(startDate, endDate, today = todayISO()) {
  const from = addDays(startDate, -RECOMMEND_RANGE_DAYS);
  const to = addDays(endDate, RECOMMEND_RANGE_DAYS);
  const lastDate = addDays(today, MAX_DAYS_AHEAD);
  // 'YYYY-MM-DD' 문자열은 사전순 비교가 날짜순 비교와 같다.
  return {
    startDate: from < today ? today : from,
    endDate: to > lastDate ? lastDate : to,
  };
}

/** 비 오는 날 비율이 기준(30%) 이상인 기간인지 */
export function isRainyTrip(rainyDays, totalDays) {
  return rainyPercent(rainyDays, totalDays) >= RAINY_TRIP_PERCENT;
}

// sums[i]는 values[0]부터 values[i - 1]까지의 합이다.
// 그래서 구간 [i, j)의 합은 sums[j] - sums[i] 한 번의 뺄셈으로 구한다.
function prefixSums(values) {
  const sums = [0];
  values.forEach((value, i) => sums.push(sums[i] + value));
  return sums;
}

/**
 * 길이 length인 창을 하루씩 밀면서 모든 기간의 비 정보를 구한다.
 * 창마다 날짜를 다시 세지 않고 누적합을 써서 전체 계산량이 O(n)이다.
 * days는 날짜순으로 빈틈없이 이어져 있어야 한다(getDailyWeather가 그렇게 돌려준다).
 */
function slidePeriods(days, length) {
  const rainySums = prefixSums(days.map((day) => (isRainyDay(day) ? 1 : 0)));
  // 비 올 확률 값이 없는 날(null)은 평균에 0%로 넣는다.
  const probabilitySums = prefixSums(
    days.map((day) => day.precipitationProbability ?? 0),
  );
  const climateSums = prefixSums(
    days.map((day) => (day.source === 'forecast' ? 0 : 1)),
  );

  const periods = [];
  for (let i = 0; i + length <= days.length; i += 1) {
    const j = i + length;
    periods.push({
      startDate: days[i].date,
      endDate: days[j - 1].date,
      rainyDays: rainySums[j] - rainySums[i],
      averageProbability: (probabilitySums[j] - probabilitySums[i]) / length,
      hasClimate: climateSums[j] - climateSums[i] > 0,
    });
  }
  return periods;
}

// 추천 순서: 옮긴 일수가 적은 순 → 비 오는 날이 적은 순 → 평균 비 올 확률이 낮은 순 → 날짜가 이른 순
function compareRecommended(a, b) {
  return (
    Math.abs(a.shift) - Math.abs(b.shift) ||
    a.rainyDays - b.rainyDays ||
    a.averageProbability - b.averageProbability ||
    a.startDate.localeCompare(b.startDate)
  );
}

// 참고용 기간 순서: 비 오는 날이 가장 적은 기간이 먼저이고, 나머지는 추천 순서와 같다.
function compareFallback(a, b) {
  return a.rainyDays - b.rainyDays || compareRecommended(a, b);
}

/**
 * 여행 기간에 비가 많으면 앞뒤 2주 안에서 비가 적은 같은 길이의 기간을 찾는다.
 *
 * @param {object[]} days 탐색 범위(searchRange)의 날씨. 날짜순으로 빈틈없이 이어진 목록
 * @param {string} startDate 원래 여행 시작일
 * @param {string} endDate 원래 여행 종료일
 * @returns {{ status: 'not-needed' | 'recommended' | 'fallback' | 'none', periods: object[] }}
 *   - not-needed: 비 오는 날이 30% 미만이라 추천하지 않는다.
 *   - recommended: 비 오는 날이 30% 미만인 기간을 최대 3개 추천한다.
 *   - fallback: 그런 기간은 없지만, 원래보다 비 오는 날이 적은 기간 1개를 참고용으로 보여준다.
 *   - none: 원래보다 나은 기간이 없다.
 *   periods의 각 기간: { startDate, endDate, shift, rainyDays, averageProbability, hasClimate }
 *   shift는 원래 시작일에서 옮긴 일수다(앞당기면 음수, 미루면 양수).
 */
export function recommendPeriods(days, startDate, endDate) {
  const length = diffDays(startDate, endDate) + 1;
  const tripDays = days.filter(
    (day) => day.date >= startDate && day.date <= endDate,
  );
  const { rainy } = summarizeRain(tripDays);
  if (!isRainyTrip(rainy, length)) return { status: 'not-needed', periods: [] };

  const others = slidePeriods(days, length)
    .filter((period) => period.startDate !== startDate)
    .map((period) => ({
      ...period,
      shift: diffDays(startDate, period.startDate),
    }));

  const recommended = others
    .filter((period) => !isRainyTrip(period.rainyDays, length))
    .sort(compareRecommended)
    .slice(0, RECOMMEND_COUNT);
  if (recommended.length)
    return { status: 'recommended', periods: recommended };

  const fewerRain = others
    .filter((period) => period.rainyDays < rainy)
    .sort(compareFallback);
  if (fewerRain.length) return { status: 'fallback', periods: [fewerRain[0]] };

  return { status: 'none', periods: [] };
}
