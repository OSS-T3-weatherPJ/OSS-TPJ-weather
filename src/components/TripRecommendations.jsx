import { formatKoreanDate } from '../utils/date';

export function TripRecommendations({ result, originalStartDate }) {
  if (!result?.needsRecommendation) return null;

  const { recommendation } = result;

  if (!recommendation) {
    return (
      <div
        role='status'
        className='alert alert-warning shadow-sm mb-0'
        aria-label='대체 여행 기간 추천'
      >
        앞뒤 2주 안에 비 오는 날이 적은 대체 기간이 없어요.
      </div>
    );
  }

  const direction =
    recommendation.startDate < originalStartDate ? '빠르게' : '늦게';
  const includesClimate = recommendation.days.some(
    (day) => day.source === 'climate',
  );

  return (
    <section
      className='alert alert-warning shadow-sm mb-0'
      aria-label='대체 여행 기간 추천'
    >
      <h2 className='h5 alert-heading fw-bold'>
        여행 기간 {result.tripDays}일 중 비 오는 날이 {result.rainyDays}일
        이에요 ({Math.round(result.rainyRatio * 100)}%).
      </h2>

      <p className='mb-3'>
        비 오는 날 비율이 30% 미만인 가장 가까운 기간을 추천해요.
      </p>

      <div className='border rounded p-3 bg-body'>
        <p className='fw-semibold mb-1'>
          {formatKoreanDate(recommendation.startDate)} ~{' '}
          {formatKoreanDate(recommendation.endDate)}
        </p>

        <p className='small text-body-secondary mb-0'>
          원래 일정에서 {recommendation.distance}일 {direction}
          {' · '}
          비 오는 날 {recommendation.rainyDays}일
          {includesClimate && ' · 과거 통계 포함'}
        </p>
      </div>
    </section>
  );
}