import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLIMATE_YEARS } from '../constants';
import { addDays, eachDay } from '../utils/date';
import { ARCHIVE_CONCURRENCY, getDailyWeather, normalizeForecast } from './weather';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

const TODAY = '2026-11-30';

/** 오늘부터 16일치 예보 응답 (시간대별은 하루 24시간) */
function forecastResponse() {
  const days = eachDay(TODAY, addDays(TODAY, 15));
  const hours = days.flatMap((date) =>
    Array.from({ length: 24 }, (_, h) => `${date}T${String(h).padStart(2, '0')}:00`),
  );
  return {
    daily: {
      time: days,
      weather_code: days.map(() => 0),
      temperature_2m_max: days.map(() => 15),
      temperature_2m_min: days.map(() => 5),
      precipitation_probability_max: days.map(() => 10),
      precipitation_sum: days.map(() => 0),
      wind_speed_10m_max: days.map(() => 3),
    },
    hourly: {
      time: hours,
      temperature_2m: hours.map(() => 10),
      weather_code: hours.map(() => 1),
      precipitation_probability: hours.map(() => 20),
    },
  };
}

function archiveResponse(startDate, endDate) {
  const days = eachDay(startDate, endDate);
  return {
    daily: {
      time: days,
      weather_code: days.map(() => 61),
      temperature_2m_max: days.map(() => 8),
      temperature_2m_min: days.map(() => 1),
      precipitation_sum: days.map(() => 3),
      wind_speed_10m_max: days.map(() => 6),
    },
  };
}

const isArchive = (url) => url.includes('archive');

describe('normalizeForecast', () => {
  it('날짜별로 묶고 시간대별 날씨는 3시간 간격만 남긴다', () => {
    const days = normalizeForecast(forecastResponse());
    const first = days.get(TODAY);

    expect(days.size).toBe(16);
    expect(first).toMatchObject({
      date: TODAY,
      source: 'forecast',
      tempMax: 15,
      precipitationProbability: 10,
    });
    expect(first.hourly.map((h) => h.hour)).toEqual([0, 3, 6, 9, 12, 15, 18, 21]);
  });
});

describe('getDailyWeather', () => {
  const location = { latitude: 35.1, longitude: 129.0, units: 'metric' };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 30, 12)); // 2026-11-30 정오 (기기 시간)
    axios.get.mockImplementation(async (url, { params }) => ({
      data: isArchive(url)
        ? archiveResponse(params.start_date, params.end_date)
        : forecastResponse(),
    }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('예보가 있는 날짜는 예보를, 없는 날짜는 과거 통계를 쓴다', async () => {
    const days = await getDailyWeather({
      ...location,
      startDate: '2026-12-14',
      endDate: '2026-12-17',
    });

    expect(days.map((d) => [d.date, d.source])).toEqual([
      ['2026-12-14', 'forecast'],
      ['2026-12-15', 'forecast'],
      ['2026-12-16', 'climate'],
      ['2026-12-17', 'climate'],
    ]);
    expect(days[2]).toMatchObject({
      precipitationProbability: 100,
      sampleYears: CLIMATE_YEARS,
    });

    // 통계는 예보가 없는 날짜 구간만, 과거 CLIMATE_YEARS년에 대해 요청한다.
    const archiveCalls = axios.get.mock.calls.filter(([url]) => isArchive(url));
    expect(archiveCalls).toHaveLength(CLIMATE_YEARS);
    expect(archiveCalls[0][1].params).toMatchObject({
      start_date: '2025-12-16',
      end_date: '2025-12-17',
    });
  });

  it('모든 날짜가 예보 범위 안이면 과거 기록을 요청하지 않는다', async () => {
    const days = await getDailyWeather({
      ...location,
      startDate: '2026-12-01',
      endDate: '2026-12-01',
    });

    expect(days[0].source).toBe('forecast');
    expect(axios.get.mock.calls.some(([url]) => isArchive(url))).toBe(false);
  });

  it('시작일이 예보 범위를 확실히 넘으면 예보를 요청하지 않는다', async () => {
    const days = await getDailyWeather({
      ...location,
      startDate: '2027-01-20',
      endDate: '2027-01-20',
    });

    expect(days[0].source).toBe('climate');
    expect(axios.get.mock.calls.every(([url]) => isArchive(url))).toBe(true);
  });

  it('단위 설정을 요청 파라미터로 넘긴다', async () => {
    await getDailyWeather({
      ...location,
      units: 'imperial',
      startDate: '2026-12-01',
      endDate: '2026-12-01',
    });

    expect(axios.get.mock.calls[0][1].params).toMatchObject({
      temperature_unit: 'fahrenheit',
      wind_speed_unit: 'mph',
    });
  });

  it('과거 기록은 동시에 ARCHIVE_CONCURRENCY개까지만 요청한다', async () => {
    let running = 0;
    let maxRunning = 0;
    axios.get.mockImplementation(async (url, { params }) => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise((resolve) => setTimeout(resolve, 1));
      running--;
      return { data: archiveResponse(params.start_date, params.end_date) };
    });

    await getDailyWeather({
      ...location,
      startDate: '2027-01-20',
      endDate: '2027-01-20',
    });

    expect(maxRunning).toBe(ARCHIVE_CONCURRENCY);
  });

  it('일부 연도 요청이 실패하면 나머지 연도로 계산한다', async () => {
    let archiveCall = 0;
    axios.get.mockImplementation(async (url, { params }) => {
      if (isArchive(url) && archiveCall++ < 3) throw new Error('timeout');
      return { data: archiveResponse(params.start_date, params.end_date) };
    });

    const [day] = await getDailyWeather({
      ...location,
      startDate: '2027-01-20',
      endDate: '2027-01-20',
    });

    expect(day.sampleYears).toBe(CLIMATE_YEARS - 3);
  });

  it('과거 기록 요청이 모두 실패하면 오류를 낸다', async () => {
    axios.get.mockRejectedValue(new Error('network'));

    await expect(
      getDailyWeather({ ...location, startDate: '2027-01-20', endDate: '2027-01-20' }),
    ).rejects.toThrow('network');
  });
});
