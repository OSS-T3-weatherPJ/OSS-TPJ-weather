import { addDays, diffDays } from './date';
import { isRainyDay, summarizeRain } from './rain';

/*
 * 여러 여행지가 여행 기간을 나눠 쓰는 일정.
 *
 * 여행지 k곳이 n일(index 0 ~ n - 1)을 나눌 때, 나눔은 경계 목록(boundaries) k - 1개로 나타낸다.
 * boundaries[i]는 (i + 2)번째 여행지에 도착하는 날의 index다. 이동하는 날은 도착하는 여행지의 날로 센다.
 * 예: 5일을 두 곳이 나눌 때 boundaries [2]는 첫 여행지 0~1일, 둘째 여행지 2~4일이다.
 * 여행지마다 최소 하루를 머물므로 경계는 1 ~ n - 1 사이에서 앞 경계보다 커야 한다.
 */

// 같은 값을 다른 순서로 더하면 소수점 끝자리가 달라질 수 있어서, 이 차이 안이면 같은 값으로 본다.
const EPSILON = 1e-9;

/** 경계 목록이 n일을 여행지마다 하루 이상씩 나누는지 */
export function isValidSplit(boundaries, totalDays) {
  return boundaries.every(
    (day, i) => day > (i === 0 ? 0 : boundaries[i - 1]) && day < totalDays,
  );
}

/** 경계 목록을 여행지별 구간 [start, end)로 바꾼다. end는 그 구간에 들어가지 않는 다음 날이다. */
export function splitRanges(boundaries, totalDays) {
  const edges = [0, ...boundaries, totalDays];
  return edges.slice(0, -1).map((start, i) => ({ start, end: edges[i + 1] }));
}

// sums[i]는 values[0]부터 values[i - 1]까지의 합이다. 구간 [i, j)의 합은 sums[j] - sums[i]다.
function prefixSums(values) {
  const sums = [0];
  values.forEach((value, i) => sums.push(sums[i] + value));
  return sums;
}

// 경계 k - 1개의 모든 경우를 앞 여행지가 먼저 끝나는 순서로 하나씩 넘긴다.
function forEachSplit(placeCount, totalDays, visit) {
  const boundaries = [];
  const addBoundary = (from) => {
    if (boundaries.length === placeCount - 1) {
      visit(boundaries);
      return;
    }
    // 뒤에 남은 여행지가 하루씩은 머물 수 있는 날까지만 경계를 놓는다.
    const last = totalDays - (placeCount - 1 - boundaries.length);
    for (let day = from; day <= last; day += 1) {
      boundaries.push(day);
      addBoundary(day + 1);
      boundaries.pop();
    }
  };
  addBoundary(1);
}

// 추천 순서: 비 오는 날 합계가 적은 순 → 평균 비 올 확률이 낮은 순 → 일수가 고르게 나뉜 순
// (가장 긴 곳과 짧은 곳의 차이). 모두 같으면 먼저 넘겨받은(앞 여행지가 먼저 끝나는) 나눔을 남긴다.
function isBetter(a, b) {
  if (a.rainyDays !== b.rainyDays) return a.rainyDays < b.rainyDays;
  if (Math.abs(a.probabilitySum - b.probabilitySum) > EPSILON) {
    return a.probabilitySum < b.probabilitySum;
  }
  return a.spread < b.spread;
}

/**
 * 비 오는 날이 가장 적어지도록 여행지별 일수를 나눈다.
 * 모든 경우를 확인한다(30일·4곳이어도 3,654가지). 여행지별 누적합으로 구간마다 바로 계산한다.
 *
 * @param {object[][]} daysByPlace 여행지마다 전체 여행 기간의 날씨. 모두 같은 날짜로 시작하고 길이가 같아야 한다
 * @returns {{ boundaries: number[], rainyDays: number, averageProbability: number } | null}
 *   여행지 수가 일수보다 많으면 null
 */
export function recommendSplit(daysByPlace) {
  const placeCount = daysByPlace.length;
  const totalDays = daysByPlace[0]?.length ?? 0;
  if (placeCount === 0 || placeCount > totalDays) return null;

  const rainySums = daysByPlace.map((days) =>
    prefixSums(days.map((day) => (isRainyDay(day) ? 1 : 0))),
  );
  // 비 올 확률 값이 없는 날(null)은 0%로 넣는다. 추천 기간(recommend.js)과 같다.
  const probabilitySums = daysByPlace.map((days) =>
    prefixSums(days.map((day) => day.precipitationProbability ?? 0)),
  );

  let best = null;
  forEachSplit(placeCount, totalDays, (boundaries) => {
    const ranges = splitRanges(boundaries, totalDays);
    const lengths = ranges.map(({ start, end }) => end - start);
    const candidate = {
      boundaries,
      rainyDays: ranges.reduce(
        (sum, { start, end }, i) =>
          sum + rainySums[i][end] - rainySums[i][start],
        0,
      ),
      probabilitySum: ranges.reduce(
        (sum, { start, end }, i) =>
          sum + probabilitySums[i][end] - probabilitySums[i][start],
        0,
      ),
      spread: Math.max(...lengths) - Math.min(...lengths),
    };
    if (!best || isBetter(candidate, best)) {
      best = { ...candidate, boundaries: [...boundaries] };
    }
  });

  return {
    boundaries: best.boundaries,
    rainyDays: best.rainyDays,
    averageProbability: best.probabilitySum / totalDays,
  };
}

/**
 * 나눔대로 여행지마다 자기 구간의 날씨와 비 요약을 붙인다.
 * @returns {{ days: object[], total: number, rainy: number, percent: number }[]}
 */
export function splitDays(daysByPlace, boundaries) {
  const totalDays = daysByPlace[0]?.length ?? 0;
  return splitRanges(boundaries, totalDays).map(({ start, end }, i) => {
    const days = daysByPlace[i].slice(start, end);
    return { days, ...summarizeRain(days) };
  });
}

/**
 * index번째 경계를 delta일(-1: 하루 일찍 이동, +1: 하루 늦게 이동) 옮긴 새 경계 목록.
 * 옮기면 어느 여행지가 하루도 남지 않게 되면 null이다.
 */
export function moveBoundary(boundaries, index, delta, totalDays) {
  const next = boundaries.map((day, i) => (i === index ? day + delta : day));
  return isValidSplit(next, totalDays) ? next : null;
}

/** 경계를 주소에 넣을 날짜(여행지에 도착하는 날)로 바꾼다. */
export function boundariesToMoves(boundaries, startDate) {
  return boundaries.map((day) => addDays(startDate, day));
}

/** 주소의 도착 날짜를 경계로 바꾼다. */
export function movesToBoundaries(moves, startDate) {
  return moves.map((date) => diffDays(startDate, date));
}
