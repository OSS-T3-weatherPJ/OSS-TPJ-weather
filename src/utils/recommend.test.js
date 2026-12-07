import { describe, expect, it } from 'vitest';
import { addDays, diffDays } from './date';
import { isRainyTrip, recommendPeriods, searchRange } from './recommend';

const TODAY = '2026-12-07';
const D0 = '2027-01-10';

/**
 * D0부터 하루씩 이어지는 날씨 목록. probabilities[i]가 D0 + i일의 비 올 확률이다.
 * climateFrom번째 날부터는 통계(climate) 날짜로 만든다.
 */
function makeDays(probabilities, climateFrom = Infinity) {
  return probabilities.map((precipitationProbability, i) => ({
    date: addDays(D0, i),
    precipitationProbability,
    source: i >= climateFrom ? 'climate' : 'forecast',
  }));
}

/** D0 + from일 ~ D0 + to일 */
const trip = (from, to) => [addDays(D0, from), addDays(D0, to)];

/** 비교하기 쉽게 기간의 시작일(D0 기준 일수)과 옮긴 일수, 비 오는 날 수만 남긴다. */
const brief = ({ periods }) =>
  periods.map((p) => ({
    start: diffDays(D0, p.startDate),
    shift: p.shift,
    rainyDays: p.rainyDays,
  }));

describe('searchRange', () => {
  it('여행 기간 앞뒤로 14일씩 넓힌다', () => {
    expect(searchRange('2027-01-10', '2027-01-14', TODAY)).toEqual({
      startDate: '2026-12-27',
      endDate: '2027-01-28',
    });
  });

  it('오늘 이전은 자른다', () => {
    expect(searchRange('2026-12-10', '2026-12-12', TODAY)).toEqual({
      startDate: TODAY,
      endDate: '2026-12-26',
    });
  });

  it('오늘부터 365일 뒤 이후는 자른다', () => {
    expect(searchRange('2027-12-01', '2027-12-05', TODAY)).toEqual({
      startDate: '2027-11-17',
      endDate: '2027-12-07',
    });
  });
});

describe('isRainyTrip', () => {
  it('비 오는 날이 30% 이상이면 비가 많은 기간이다', () => {
    expect(isRainyTrip(3, 10)).toBe(true);
    expect(isRainyTrip(2, 10)).toBe(false);
    expect(isRainyTrip(1, 1)).toBe(true);
    expect(isRainyTrip(0, 1)).toBe(false);
  });

  it('화면에 보이는 비율과 같도록 반올림한 값으로 판단한다', () => {
    // 8/27 = 29.6%는 화면에 30%로 보인다.
    expect(isRainyTrip(8, 27)).toBe(true);
  });
});

describe('recommendPeriods', () => {
  it('비 오는 날이 30% 미만이면 추천하지 않는다', () => {
    const days = makeDays([0, 0, 80, 0, 0, 0, 0, 0, 0]);
    expect(recommendPeriods(days, ...trip(1, 5))).toEqual({
      status: 'not-needed',
      periods: [],
    });
  });

  it('원래 기간과 비가 많은 기간은 빼고 옮긴 일수 → 비 오는 날 → 평균 확률 순으로 3개 추천한다', () => {
    // 여행: 5~8일째(비 오는 날 2일, 50%)
    const days = makeDays([0, 0, 0, 30, 0, 0, 80, 80, 0, 0, 0, 80, 0, 0]);
    const result = recommendPeriods(days, ...trip(5, 8));

    expect(result.status).toBe('recommended');
    expect(brief(result)).toEqual([
      // 2일 차이 중에서는 평균 비 올 확률이 낮은(20% < 27.5%) 7일째가 먼저다.
      { start: 7, shift: 2, rainyDays: 1 },
      { start: 3, shift: -2, rainyDays: 1 },
      // 3일 차이 중에서는 비 오는 날이 적은(0일 < 1일) 2일째가 먼저다.
      { start: 2, shift: -3, rainyDays: 0 },
    ]);
    expect(result.periods[0]).toEqual({
      startDate: '2027-01-17',
      endDate: '2027-01-20',
      shift: 2,
      rainyDays: 1,
      averageProbability: 20,
      hasClimate: false,
    });
  });

  it('옮긴 일수와 비 정보가 같으면 이른 날짜가 먼저이고, 통계 날짜가 섞이면 표시한다', () => {
    // 5일째부터 통계 날짜
    const days = makeDays([0, 0, 80, 80, 0, 0, 0], 5);
    const result = recommendPeriods(days, ...trip(2, 3));

    expect(brief(result)).toEqual([
      { start: 0, shift: -2, rainyDays: 0 },
      { start: 4, shift: 2, rainyDays: 0 },
      { start: 5, shift: 3, rainyDays: 0 },
    ]);
    expect(result.periods.map((p) => p.hasClimate)).toEqual([
      false,
      true,
      true,
    ]);
  });

  it('하루짜리 여행은 비 오지 않는 날 중 가깝고 비 올 확률이 낮은 날을 추천한다', () => {
    const days = makeDays([10, 40, 80, 20, 60]);
    const result = recommendPeriods(days, ...trip(2, 2));

    expect(result.status).toBe('recommended');
    expect(
      result.periods.map((p) => [
        p.startDate,
        p.endDate,
        p.shift,
        p.averageProbability,
      ]),
    ).toEqual([
      ['2027-01-13', '2027-01-13', 1, 20],
      ['2027-01-11', '2027-01-11', -1, 40],
      ['2027-01-10', '2027-01-10', -2, 10],
    ]);
  });

  it('비 올 확률 값이 없는 날은 비 오지 않는 날로 세고 평균에는 0%로 넣는다', () => {
    const days = makeDays([null, 70, 10]);
    const result = recommendPeriods(days, ...trip(1, 1));

    expect(result.periods.map((p) => [p.shift, p.averageProbability])).toEqual([
      [-1, 0],
      [1, 10],
    ]);
  });

  it('30% 미만인 기간이 없으면 비 오는 날이 가장 적은 기간을 참고용으로 보여준다', () => {
    // 여행: 3~5일째(3일 모두 비). 6~8일째는 비 오는 날 1일(33%)이라 추천 기준은 못 넘는다.
    const days = makeDays([80, 0, 80, 80, 80, 80, 0, 80, 0]);
    const result = recommendPeriods(days, ...trip(3, 5));

    expect(result.status).toBe('fallback');
    // 1일 차이인 기간(비 2일)보다 3일 차이지만 비가 1일인 기간이 먼저다.
    expect(brief(result)).toEqual([{ start: 6, shift: 3, rainyDays: 1 }]);
  });

  it('원래보다 나은 기간이 없으면 none이다', () => {
    const allRainy = makeDays([80, 80, 80, 80, 80]);
    expect(recommendPeriods(allRainy, ...trip(1, 3))).toEqual({
      status: 'none',
      periods: [],
    });

    // 탐색 범위가 잘려서 원래 기간밖에 없을 때
    const onlyTrip = makeDays([80, 80]);
    expect(recommendPeriods(onlyTrip, ...trip(0, 1)).status).toBe('none');
  });
});
