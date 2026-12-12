import { describe, expect, it } from 'vitest';
import { eachDay } from './date';
import { recommendPeriod } from './recommend';

function weatherDays(startDate, endDate, probabilityForDate) {
  return eachDay(startDate, endDate).map((date) => ({
    date,
    precipitationProbability: probabilityForDate(date),
  }));
}

describe('recommendPeriod', () => {
  it('비 오는 날이 여행 기간의 30% 이상이면 가장 가까운 적절한 기간을 추천한다', () => {
    const days = weatherDays(
      '2026-11-17',
      '2026-12-17',
      (date) => (date === '2026-12-02' ? 50 : 0),
    );

    const result = recommendPeriod(
      days,
      { startDate: '2026-12-01', endDate: '2026-12-03' },
      '2026-12-01',
    );

    expect(result).toMatchObject({
      rainyDays: 1,
      tripDays: 3,
      needsRecommendation: true,
    });
    expect(result.recommendation).toMatchObject({
      startDate: '2026-12-03',
      endDate: '2026-12-05',
      rainyDays: 0,
    });
  });

  it('강우확률이 50%인 날도 비 오는 날로 센다', () => {
    const days = weatherDays(
      '2026-12-01',
      '2026-12-15',
      (date) => (date === '2026-12-01' ? 50 : 0),
    );

    const result = recommendPeriod(
      days,
      { startDate: '2026-12-01', endDate: '2026-12-01' },
      '2026-12-01',
    );

    expect(result).toMatchObject({
      rainyDays: 1,
      needsRecommendation: true,
    });
    expect(result.recommendation).toMatchObject({
      startDate: '2026-12-02',
      rainyDays: 0,
    });
  });

  it('비 오는 날 비율이 기준보다 낮으면 대체 기간을 추천하지 않는다', () => {
    const days = weatherDays('2026-11-17', '2026-12-17', () => 0);

    const result = recommendPeriod(
      days,
      { startDate: '2026-12-01', endDate: '2026-12-03' },
      '2026-12-01',
    );

    expect(result.needsRecommendation).toBe(false);
    expect(result.recommendation).toBeNull();
  });

  it('오늘 이전 날짜는 추천 후보에서 제외한다', () => {
    const days = weatherDays(
      '2026-11-17',
      '2026-12-17',
      (date) =>
        date >= '2026-12-01' && date <= '2026-12-03' ? 100 : 0,
    );

    const result = recommendPeriod(
      days,
      { startDate: '2026-12-01', endDate: '2026-12-03' },
      '2026-12-01',
    );

    expect(result.recommendation.startDate).toBe('2026-12-04');
  });

  it('적절한 후보가 없으면 추천 기간이 없음을 돌려준다', () => {
    const days = weatherDays('2026-11-17', '2026-12-17', () => 100);

    const result = recommendPeriod(
      days,
      { startDate: '2026-12-01', endDate: '2026-12-02' },
      '2026-12-01',
    );

    expect(result.needsRecommendation).toBe(true);
    expect(result.recommendation).toBeNull();
  });

  it('날씨 데이터가 부족하거나 여행 기간이 허용 범위를 넘으면 null을 돌려준다', () => {
    expect(
      recommendPeriod(
        [{ date: '2026-12-01', precipitationProbability: 80 }],
        { startDate: '2026-12-01', endDate: '2026-12-02' },
        '2026-12-01',
      ),
    ).toBeNull();

    expect(
      recommendPeriod(
        [],
        { startDate: '2026-12-01', endDate: '2027-01-01' },
        '2026-12-01',
      ),
    ).toBeNull();
  });
});