import { describe, expect, it } from 'vitest';
import { aggregateClimate } from './climate';

/** rows: [{ date, precip, code, max, min, wind }] → archive 응답의 daily 형태 */
function yearData(yearsAgo, rows) {
  return {
    yearsAgo,
    daily: {
      time: rows.map((r) => r.date),
      weather_code: rows.map((r) => r.code ?? 3),
      temperature_2m_max: rows.map((r) => r.max ?? 10),
      temperature_2m_min: rows.map((r) => r.min ?? 0),
      precipitation_sum: rows.map((r) => r.precip),
      wind_speed_10m_max: rows.map((r) => r.wind ?? 5),
    },
  };
}

describe('aggregateClimate', () => {
  it('1mm 이상 온 해의 비율을 비 올 확률로, 나머지는 평균으로 계산한다', () => {
    const result = aggregateClimate(
      ['2026-12-05'],
      [
        yearData(1, [{ date: '2025-12-05', precip: 0, code: 1, max: 12, min: 2 }]),
        yearData(2, [{ date: '2024-12-05', precip: 2.5, code: 61, max: 8, min: 4 }]),
        yearData(3, [{ date: '2023-12-05', precip: 0.4, code: 51, max: 10, min: 3 }]),
        yearData(4, [{ date: '2022-12-05', precip: 1, code: 63, max: 6, min: 1 }]),
      ],
    );

    expect(result.get('2026-12-05')).toEqual({
      date: '2026-12-05',
      source: 'climate',
      weatherCode: 61,
      tempMax: 9,
      tempMin: 2.5,
      precipitationProbability: 50,
      precipitationSum: 1,
      windSpeedMax: 5,
      sampleYears: 4,
    });
  });

  it('비가 우세하지 않으면 비가 안 온 해들에서 대표 날씨를 고른다', () => {
    const result = aggregateClimate(
      ['2026-12-05'],
      [
        yearData(1, [{ date: '2025-12-05', precip: 0, code: 3 }]),
        yearData(2, [{ date: '2024-12-05', precip: 0, code: 0 }]),
        yearData(3, [{ date: '2023-12-05', precip: 0, code: 0 }]),
        yearData(4, [{ date: '2022-12-05', precip: 5, code: 65 }]),
      ],
    );

    const day = result.get('2026-12-05');
    expect(day.precipitationProbability).toBe(25);
    expect(day.weatherCode).toBe(0);
  });

  it('2월 29일은 평년에 2월 28일 기록을 쓴다', () => {
    const result = aggregateClimate(
      ['2028-02-29'],
      [
        yearData(1, [{ date: '2027-02-28', precip: 3 }]),
        yearData(4, [{ date: '2024-02-29', precip: 0 }]),
      ],
    );

    const day = result.get('2028-02-29');
    expect(day.sampleYears).toBe(2);
    expect(day.precipitationProbability).toBe(50);
  });

  it('기록이 없는 해는 빼고, 기록이 하나도 없는 날짜는 결과에서 뺀다', () => {
    const result = aggregateClimate(
      ['2026-12-05', '2026-12-06'],
      [
        yearData(1, [
          { date: '2025-12-05', precip: 0 },
          { date: '2025-12-06', precip: null },
        ]),
        yearData(2, [{ date: '2024-12-05', precip: null }]),
      ],
    );

    expect(result.get('2026-12-05').sampleYears).toBe(1);
    expect(result.has('2026-12-06')).toBe(false);
  });
});
