import { describe, expect, it } from 'vitest';
import { addDays } from './date';
import {
  boundariesToMoves,
  isValidSplit,
  moveBoundary,
  movesToBoundaries,
  recommendSplit,
  splitDays,
} from './itinerary';

const D0 = '2027-01-10';
const R = 90; // 비 오는 날의 비 올 확률
const DRY = 0;

/** D0부터 하루씩 이어지는 한 여행지의 날씨. probabilities[i]가 D0 + i일의 비 올 확률이다. */
const makeDays = (probabilities) =>
  probabilities.map((precipitationProbability, i) => ({
    date: addDays(D0, i),
    precipitationProbability,
    source: 'forecast',
  }));

/** n일 동안 날씨가 모두 같은 여행지 */
const sameDays = (n, probability = DRY) => makeDays(Array(n).fill(probability));

describe('recommendSplit', () => {
  it('여행지가 한 곳이면 경계 없이 전체 기간을 쓴다', () => {
    expect(recommendSplit([makeDays([R, DRY, R])])).toEqual({
      boundaries: [],
      rainyDays: 2,
      averageProbability: 60,
    });
  });

  it('여행지마다 비가 오지 않는 날에 머물도록 나눈다', () => {
    const tokyo = makeDays([DRY, DRY, DRY, R, R, R]);
    const osaka = makeDays([R, R, R, DRY, DRY, DRY]);

    expect(recommendSplit([tokyo, osaka])).toMatchObject({
      boundaries: [3],
      rainyDays: 0,
    });
  });

  it('비 오는 날 수가 같으면 평균 비 올 확률이 낮은 나눔을 고른다', () => {
    const a = makeDays([10, 10, 40, 40]);
    const b = makeDays([40, 40, 10, 10]);

    expect(recommendSplit([a, b])).toEqual({
      boundaries: [2],
      rainyDays: 0,
      averageProbability: 10,
    });
  });

  it('비가 같으면 일수를 고르게 나누고, 그래도 같으면 앞 여행지가 먼저 끝나는 나눔을 고른다', () => {
    expect(recommendSplit([sameDays(5), sameDays(5)]).boundaries).toEqual([2]);
    expect(recommendSplit([sameDays(6), sameDays(6)]).boundaries).toEqual([3]);
    // 6일·4곳: 1, 1, 2, 2일
    expect(
      recommendSplit([sameDays(6), sameDays(6), sameDays(6), sameDays(6)])
        .boundaries,
    ).toEqual([1, 2, 4]);
  });

  it('비를 피하는 것이 고르게 나누는 것보다 먼저다', () => {
    const a = makeDays([DRY, DRY, DRY, DRY, R]);
    const b = makeDays([R, R, R, R, DRY]);

    expect(recommendSplit([a, b]).boundaries).toEqual([4]);
  });

  it('여행지마다 최소 하루를 머문다', () => {
    // 둘째 여행지는 매일 비가 와도 하루는 머문다.
    expect(recommendSplit([sameDays(4), sameDays(4, R)])).toMatchObject({
      boundaries: [3],
      rainyDays: 1,
    });
    expect(
      recommendSplit([sameDays(3), sameDays(3), sameDays(3)]).boundaries,
    ).toEqual([1, 2]);
  });

  it('여행지가 일수보다 많으면 나눌 수 없다', () => {
    expect(recommendSplit([sameDays(2), sameDays(2), sameDays(2)])).toBeNull();
    expect(recommendSplit([])).toBeNull();
  });

  it('비 올 확률 값이 없는 날은 0%로 본다', () => {
    const a = makeDays([null, null, R]);
    const b = makeDays([R, R, null]);

    expect(recommendSplit([a, b])).toEqual({
      boundaries: [2],
      rainyDays: 0,
      averageProbability: 0,
    });
  });

  it('30일·4곳도 모든 경우를 확인해 가장 비가 적은 나눔을 찾는다', () => {
    // 여행지마다 비가 오지 않는 주가 다르다: 0~6일, 7~14일, 15~21일, 22~29일
    const dryBetween = (from, to) =>
      makeDays(
        Array.from({ length: 30 }, (_, i) => (i >= from && i <= to ? DRY : R)),
      );
    const places = [
      dryBetween(0, 6),
      dryBetween(7, 14),
      dryBetween(15, 21),
      dryBetween(22, 29),
    ];

    expect(recommendSplit(places)).toMatchObject({
      boundaries: [7, 15, 22],
      rainyDays: 0,
    });
  });
});

describe('splitDays', () => {
  it('여행지마다 자기 구간의 날씨와 비 요약을 붙인다', () => {
    const a = makeDays([R, DRY, DRY, DRY]);
    const b = makeDays([DRY, DRY, R, R]);

    const [first, second] = splitDays([a, b], [1]);

    expect(first.days.map((day) => day.date)).toEqual([D0]);
    expect(first).toMatchObject({ total: 1, rainy: 1, percent: 100 });
    expect(second.days.map((day) => day.date)).toEqual([
      addDays(D0, 1),
      addDays(D0, 2),
      addDays(D0, 3),
    ]);
    expect(second).toMatchObject({ total: 3, rainy: 2, percent: 67 });
  });
});

describe('moveBoundary', () => {
  it('경계를 하루 일찍, 하루 늦게 옮긴다', () => {
    expect(moveBoundary([2], 0, -1, 5)).toEqual([1]);
    expect(moveBoundary([2], 0, 1, 5)).toEqual([3]);
    expect(moveBoundary([1, 2, 4], 1, 1, 6)).toEqual([1, 3, 4]);
  });

  it('어느 여행지가 하루도 남지 않게 되면 옮길 수 없다', () => {
    expect(moveBoundary([1], 0, -1, 5)).toBeNull();
    expect(moveBoundary([4], 0, 1, 5)).toBeNull();
    expect(moveBoundary([1, 2, 4], 1, -1, 6)).toBeNull();
    expect(moveBoundary([1, 2, 4], 1, 2, 6)).toBeNull();
  });
});

describe('isValidSplit', () => {
  it('경계가 1 ~ n-1 사이에서 앞 경계보다 커야 한다', () => {
    expect(isValidSplit([], 1)).toBe(true);
    expect(isValidSplit([1, 2], 3)).toBe(true);
    expect(isValidSplit([0], 3)).toBe(false);
    expect(isValidSplit([3], 3)).toBe(false);
    expect(isValidSplit([2, 2], 4)).toBe(false);
    expect(isValidSplit([2, 1], 4)).toBe(false);
  });
});

describe('boundariesToMoves, movesToBoundaries', () => {
  it('경계와 도착 날짜를 서로 바꾼다', () => {
    const moves = boundariesToMoves([2, 5], D0);
    expect(moves).toEqual(['2027-01-12', '2027-01-15']);
    expect(movesToBoundaries(moves, D0)).toEqual([2, 5]);
  });
});
