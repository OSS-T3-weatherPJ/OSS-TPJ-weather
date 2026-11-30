import { RAIN_MM_THRESHOLD, RAINY_PROBABILITY_THRESHOLD } from '../constants';
import { shiftYears } from './date';

const average = (values) => {
  const valid = values.filter((v) => v != null);
  if (!valid.length) return null;
  return valid.reduce((sum, v) => sum + v, 0) / valid.length;
};

const roundTo1 = (value) => (value == null ? null : Math.round(value * 10) / 10);

function mostCommon(values) {
  const counts = new Map();
  let best = null;
  let bestCount = 0;
  for (const value of values) {
    if (value == null) continue;
    const count = (counts.get(value) ?? 0) + 1;
    counts.set(value, count);
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best;
}

/**
 * 과거 여러 해의 일별 기록으로 날짜별 통계 기반 예상치를 만든다.
 *
 * @param {string[]} dates 예상치를 만들 날짜 목록 (YYYY-MM-DD)
 * @param {{ yearsAgo: number, daily: object }[]} yearlyData
 *   yearsAgo년 전 같은 기간의 Open-Meteo archive 응답의 daily 필드
 * @returns {Map<string, object>} 날짜 → DayWeather (source: 'climate')
 */
export function aggregateClimate(dates, yearlyData) {
  const years = yearlyData.map(({ yearsAgo, daily }) => ({
    yearsAgo,
    daily,
    indexByDate: new Map(daily.time.map((time, i) => [time, i])),
  }));

  const result = new Map();

  for (const date of dates) {
    const samples = [];
    for (const { yearsAgo, daily, indexByDate } of years) {
      const i = indexByDate.get(shiftYears(date, yearsAgo));
      if (i === undefined || daily.precipitation_sum[i] == null) continue;
      samples.push({
        precipitation: daily.precipitation_sum[i],
        weatherCode: daily.weather_code[i],
        tempMax: daily.temperature_2m_max[i],
        tempMin: daily.temperature_2m_min[i],
        windSpeedMax: daily.wind_speed_10m_max[i],
      });
    }
    if (!samples.length) continue;

    const isRainySample = (s) => s.precipitation >= RAIN_MM_THRESHOLD;
    const rainySamples = samples.filter(isRainySample);
    const precipitationProbability = Math.round(
      (rainySamples.length / samples.length) * 100,
    );

    // 대표 날씨는 비 올 확률과 어긋나지 않도록, 비가 우세하면 비 온 해들에서,
    // 아니면 비가 안 온 해들에서 가장 흔한 날씨 코드를 고른다.
    const representativePool =
      precipitationProbability >= RAINY_PROBABILITY_THRESHOLD
        ? rainySamples
        : samples.filter((s) => !isRainySample(s));

    result.set(date, {
      date,
      source: 'climate',
      weatherCode: mostCommon(representativePool.map((s) => s.weatherCode)),
      tempMax: roundTo1(average(samples.map((s) => s.tempMax))),
      tempMin: roundTo1(average(samples.map((s) => s.tempMin))),
      precipitationProbability,
      precipitationSum: roundTo1(average(samples.map((s) => s.precipitation))),
      windSpeedMax: roundTo1(average(samples.map((s) => s.windSpeedMax))),
      sampleYears: samples.length,
    });
  }

  return result;
}
