import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { RAINY_TRIP_PERCENT, RECOMMEND_RANGE_DAYS } from '../constants';
import { useTripWeather } from '../hooks/useTripWeather';
import { trackEvent } from '../utils/analytics';
import { formatMonthDay } from '../utils/date';
import { formatNumber } from '../utils/format';
import { recommendPeriods, searchRange } from '../utils/recommend';
import { tripToSearchParams } from '../utils/tripParams';

/** 원래 시작일에서 옮긴 일수: '3일 늦게', '2일 일찍' */
function describeShift(shift) {
  return shift > 0 ? `${shift}일 늦게` : `${-shift}일 일찍`;
}

/** 추천 기간 하나. [이 기간으로 보기]는 그 기간의 결과 주소로 간다. */
function PeriodCard({ place, period }) {
  const oneDay = period.startDate === period.endDate;
  const dates = oneDay
    ? formatMonthDay(period.startDate)
    : `${formatMonthDay(period.startDate)} ~ ${formatMonthDay(period.endDate)}`;
  const rain = oneDay
    ? `비 올 확률 ${formatNumber(period.averageProbability, '%')}`
    : `비 오는 날 ${period.rainyDays}일`;
  const query = tripToSearchParams({
    place,
    startDate: period.startDate,
    endDate: period.endDate,
  });

  return (
    <li className='col'>
      <div className='card h-100'>
        <div className='card-body d-flex flex-column gap-2 p-3'>
          <p className='fw-semibold mb-0'>{dates}</p>
          <p className='small text-body-secondary mb-0'>
            {describeShift(period.shift)} · {rain}
            {period.hasClimate && (
              <span className='badge rounded-pill bg-warning-subtle text-warning-emphasis ms-1'>
                통계 포함
              </span>
            )}
          </p>
          <Link
            to={`/weather?${query}`}
            className='btn btn-sm btn-outline-primary mt-auto'
            onClick={() =>
              trackEvent({
                category: 'Trip Search',
                action: 'Pick Alternative',
                label: place.name,
                value: period.shift,
              })
            }
          >
            이 기간으로 보기
          </Link>
        </div>
      </div>
    </li>
  );
}

/**
 * 비가 많은 여행 기간일 때 보여주는 대체 기간 추천.
 * 비가 많을 때만 렌더링해서, 앞뒤 2주 날씨는 그때만 따로 받는다.
 * (비 걱정이 적은 여행까지 앞뒤 2주를 받으면, 예보만으로 되는 가까운 여행도 과거 기록을 기다려야 한다.)
 */
export function AlternativePeriods({ place, startDate, endDate }) {
  // 탐색 범위가 바뀔 때만 새 객체를 만든다(WeatherPage의 trip과 같은 이유).
  const range = useMemo(
    () => ({ place, ...searchRange(startDate, endDate) }),
    [place, startDate, endDate],
  );
  const { days, loading, error } = useTripWeather(range);
  const result = useMemo(
    () => (days ? recommendPeriods(days, startDate, endDate) : null),
    [days, startDate, endDate],
  );

  let content = null;
  if (loading) {
    content = (
      <p role='status' className='small text-body-secondary mb-0'>
        <span
          className='spinner-border spinner-border-sm text-primary me-2'
          aria-hidden='true'
        />
        앞뒤 {RECOMMEND_RANGE_DAYS}일의 날씨를 살펴보는 중이에요…
      </p>
    );
  } else if (error) {
    content = (
      <p className='small text-body-secondary mb-0'>
        다른 기간의 날씨를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
      </p>
    );
  } else if (result?.status === 'recommended') {
    content = (
      <>
        <p className='small text-body-secondary mb-0'>
          앞뒤 {RECOMMEND_RANGE_DAYS}일 안에서 비 오는 날이 {RAINY_TRIP_PERCENT}
          % 미만인 기간을 가까운 순서로 골랐어요.
        </p>
        <PeriodList place={place} periods={result.periods} />
      </>
    );
  } else if (result?.status === 'fallback') {
    content = (
      <>
        <p className='small text-body-secondary mb-0'>
          앞뒤 {RECOMMEND_RANGE_DAYS}일 안에 비 오는 날이 {RAINY_TRIP_PERCENT}%
          미만인 기간은 없어요. 참고로, 원래보다 비 오는 날이 가장 적은
          기간이에요.
        </p>
        <PeriodList place={place} periods={result.periods} />
      </>
    );
  } else if (result?.status === 'none') {
    content = (
      <p className='small text-body-secondary mb-0'>
        앞뒤 {RECOMMEND_RANGE_DAYS}일 안에는 더 나은 기간이 없어요.
      </p>
    );
  }
  // not-needed: 처음 받은 날씨와 앞뒤 2주를 받는 사이에 예보가 바뀐 드문 경우다. 아무것도 보여주지 않는다.
  if (!content) return null;

  return (
    <section
      className='d-flex flex-column gap-2 text-start'
      aria-labelledby='alternative-periods-title'
    >
      <h3 id='alternative-periods-title' className='fs-6 fw-bold mb-0'>
        비가 적은 다른 기간
      </h3>
      {content}
    </section>
  );
}

function PeriodList({ place, periods }) {
  return (
    <ul className='row row-cols-1 row-cols-sm-3 g-2 list-unstyled mb-0'>
      {periods.map((period) => (
        <PeriodCard key={period.startDate} place={place} period={period} />
      ))}
    </ul>
  );
}
