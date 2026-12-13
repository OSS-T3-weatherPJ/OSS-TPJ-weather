// 서비스 전반에서 쓰는 기준값. 값을 바꿀 때는 docs/PLAN.md도 함께 고친다.

export const APP_NAME = '여행 날씨 체크';
export const REPO_URL = 'https://github.com/OSS-T3-weatherPJ/OSS-TPJ-weather';

/** 통계 기반 예상에 쓰는 과거 연도 수 */
export const CLIMATE_YEARS = 10;

/** 과거 기록에서 '비 온 날'로 보는 하루 강수량(mm) */
export const RAIN_MM_THRESHOLD = 1;

/** '비 오는 날'로 판정하는 비 올 확률(%) */
export const RAINY_PROBABILITY_THRESHOLD = 50;

/** 날짜 입력에서 고를 수 있는 가장 먼 날 (오늘부터 며칠 뒤) */
export const MAX_DAYS_AHEAD = 365;

/** 한 번에 입력할 수 있는 여행 기간의 최대 일수 */
export const MAX_TRIP_DAYS = 30;

/** 대체 기간을 찾을 때 원래 여행 앞뒤로 탐색할 날짜 수 */
export const RECOMMENDATION_WINDOW_DAYS = 14;

/** 대체 기간 추천을 시작하는 비 오는 날의 최소 비율 */
export const RAINY_DAYS_RATIO_THRESHOLD = 0.3;