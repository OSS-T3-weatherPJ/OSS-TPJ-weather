import axios from 'axios';
import { CLIMATE_YEARS } from '../constants';
import { retry, settleWithConcurrency } from '../utils/async';
import { aggregateClimate } from '../utils/climate';
import { diffDays, eachDay, shiftYears, todayISO } from '../utils/date';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';

/** Open-Meteo가 제공하는 예보 일수 (오늘 포함) */
export const FORECAST_DAYS = 16;

const FORECAST_DAILY_VARS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'precipitation_sum',
  'wind_speed_10m_max',
].join(',');

const FORECAST_HOURLY_VARS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
].join(',');

const ARCHIVE_DAILY_VARS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'wind_speed_10m_max',
].join(',');

const HOURLY_STEP = 3;

// archive API는 같은 IP의 동시 요청이 5개 안팎을 넘으면 429로 거절한다.
// 10년 구간을 한 번에 요청하면 빠르지만 분당 사용량(600)의 약 1/5을 쓰므로
// 연도별로 나눠 동시에 4개까지만 보낸다. (2026-11-30 측정)
export const ARCHIVE_CONCURRENCY = 4;
const ARCHIVE_RETRY = {
  retries: 2,
  delayMs: 1000,
  shouldRetry: (error) => error?.response?.status === 429,
};

function unitParams(units) {
  return units === 'imperial'
    ? { temperature_unit: 'fahrenheit', wind_speed_unit: 'mph' }
    : { temperature_unit: 'celsius', wind_speed_unit: 'ms' };
}

/**
 * Open-Meteo 예보 응답을 날짜별 DayWeather로 바꾼다.
 * 시간대별 날씨는 HOURLY_STEP시간 간격만 남긴다.
 *
 * @returns {Map<string, object>} 날짜 → DayWeather (source: 'forecast')
 */
export function normalizeForecast({ daily, hourly }) {
  const hoursByDate = new Map();
  hourly.time.forEach((time, i) => {
    const [date, clock] = time.split('T');
    const hour = Number(clock.slice(0, 2));
    if (hour % HOURLY_STEP !== 0) return;
    if (!hoursByDate.has(date)) hoursByDate.set(date, []);
    hoursByDate.get(date).push({
      hour,
      temperature: hourly.temperature_2m[i],
      weatherCode: hourly.weather_code[i],
      precipitationProbability: hourly.precipitation_probability[i],
    });
  });

  const days = new Map();
  daily.time.forEach((date, i) => {
    days.set(date, {
      date,
      source: 'forecast',
      weatherCode: daily.weather_code[i],
      tempMax: daily.temperature_2m_max[i],
      tempMin: daily.temperature_2m_min[i],
      precipitationProbability: daily.precipitation_probability_max[i],
      precipitationSum: daily.precipitation_sum[i],
      windSpeedMax: daily.wind_speed_10m_max[i],
      hourly: hoursByDate.get(date) ?? [],
    });
  });
  return days;
}

async function fetchForecast({ latitude, longitude, units }) {
  const { data } = await axios.get(FORECAST_URL, {
    params: {
      latitude,
      longitude,
      timezone: 'auto',
      forecast_days: FORECAST_DAYS,
      daily: FORECAST_DAILY_VARS,
      hourly: FORECAST_HOURLY_VARS,
      ...unitParams(units),
    },
  });
  return normalizeForecast(data);
}

/** 과거 CLIMATE_YEARS년 동안 같은 기간의 기록으로 통계 기반 예상치를 만든다. */
async function fetchClimate({ latitude, longitude, startDate, endDate, units }) {
  const yearsAgoList = Array.from({ length: CLIMATE_YEARS }, (_, i) => i + 1);

  const fetchYear = (yearsAgo) =>
    retry(
      () =>
        axios.get(ARCHIVE_URL, {
          params: {
            latitude,
            longitude,
            timezone: 'auto',
            start_date: shiftYears(startDate, yearsAgo),
            end_date: shiftYears(endDate, yearsAgo),
            daily: ARCHIVE_DAILY_VARS,
            ...unitParams(units),
          },
        }),
      ARCHIVE_RETRY,
    );

  const responses = await settleWithConcurrency(
    yearsAgoList,
    ARCHIVE_CONCURRENCY,
    fetchYear,
  );

  // 일부 연도 요청이 실패해도 나머지로 계산한다.
  const yearlyData = responses.flatMap((response, i) =>
    response.status === 'fulfilled'
      ? [{ yearsAgo: yearsAgoList[i], daily: response.value.data.daily }]
      : [],
  );
  if (!yearlyData.length) throw responses[0].reason;

  return aggregateClimate(eachDay(startDate, endDate), yearlyData);
}

/**
 * startDate ~ endDate의 날짜별 날씨.
 * 예보가 있는 날짜는 예보를, 없는 날짜는 과거 통계 기반 예상치를 쓴다.
 *
 * @returns {Promise<object[]>} DayWeather 목록 (날짜순)
 */
export async function getDailyWeather({
  latitude,
  longitude,
  startDate,
  endDate,
  units,
}) {
  const dates = eachDay(startDate, endDate);

  // 시작일이 예보 범위를 확실히 넘으면(시차 여유 1일) 예보 요청을 건너뛴다.
  const forecastReachable = diffDays(todayISO(), startDate) <= FORECAST_DAYS;
  const forecastDays = forecastReachable
    ? await fetchForecast({ latitude, longitude, units })
    : new Map();

  const missing = dates.filter((date) => !forecastDays.has(date));
  const climateDays = missing.length
    ? await fetchClimate({
        latitude,
        longitude,
        startDate: missing[0],
        endDate: missing[missing.length - 1],
        units,
      })
    : new Map();

  return dates.map((date) => {
    const day = forecastDays.get(date) ?? climateDays.get(date);
    if (!day) throw new Error(`${date}의 날씨 정보를 찾지 못했습니다.`);
    return day;
  });
}
