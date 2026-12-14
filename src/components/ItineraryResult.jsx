import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CLIMATE_YEARS } from '../constants';
import { useItineraryWeather } from '../hooks/useItineraryWeather';
import { describePlace } from '../services/geocoding';
import { trackEvent } from '../utils/analytics';
import { diffDays, formatKoreanRange, formatMonthDay } from '../utils/date';
import {
  boundariesToMoves,
  moveBoundary,
  movesToBoundaries,
  recommendSplit,
  splitDays,
} from '../utils/itinerary';
import { rainyPercent } from '../utils/rain';
import { tripToSearchParams } from '../utils/tripParams';
import { AddDestination } from './AddDestination';
import { Toast } from './Toast';
import { TripDayList } from './TripDayList';

const ERROR_MESSAGE =
  '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

// 여행지마다 막대와 번호에 같은 색을 쓴다. subtle 색은 다크모드에서도 글자와 대비가 맞는다.
const PLACE_COLORS = [
  'bg-primary-subtle text-primary-emphasis',
  'bg-success-subtle text-success-emphasis',
  'bg-warning-subtle text-warning-emphasis',
  'bg-info-subtle text-info-emphasis',
];

function formatSegmentDates({ days }) {
  const first = days[0].date;
  const last = days[days.length - 1].date;
  return first === last
    ? formatMonthDay(first)
    : `${formatMonthDay(first)} ~ ${formatMonthDay(last)}`;
}

/**
 * 여행지가 여러 곳인 일정의 결과.
 * 여행지마다 전체 기간의 날씨를 차례로 받은 뒤, 비 오는 날이 가장 적어지게 일수를 나눠(추천 나눔)
 * 맨 위에 일정 요약을, 그 아래에 여행지별 날짜 목록을 보여준다.
 * WeatherPage가 주소마다 key를 달리 줘서, 여행지를 더하거나 빼면 빈 상태에서 새로 시작한다.
 *
 * moves: 직접 조정한 도착 날짜(주소의 move). 비어 있으면 추천 나눔을 쓴다.
 * 이동하는 날을 옮기면 주소의 move만 바꾼다. 받아 둔 날씨로 바로 다시 나누므로 다시 조회하지 않는다.
 */
export function ItineraryResult({ trip, moves }) {
  const { places, startDate, endDate } = trip;
  const navigate = useNavigate();
  const { daysByPlace, loadedCount, loading, error } =
    useItineraryWeather(trip);
  const totalDays = diffDays(startDate, endDate) + 1;

  const recommended = useMemo(
    () => daysByPlace && recommendSplit(daysByPlace),
    [daysByPlace],
  );
  const boundaries = useMemo(
    () =>
      moves.length
        ? movesToBoundaries(moves, startDate)
        : (recommended?.boundaries ?? null),
    [moves, startDate, recommended],
  );
  const segments = useMemo(
    () =>
      daysByPlace && boundaries ? splitDays(daysByPlace, boundaries) : null,
    [daysByPlace, boundaries],
  );
  const rainyDays = segments?.reduce((sum, { rainy }) => sum + rainy, 0) ?? 0;
  const adjusted =
    !!recommended && boundaries.join() !== recommended.boundaries.join();
  const moreRain = adjusted ? rainyDays - recommended.rainyDays : 0;

  // 경계를 옮기면 주소만 바꾸고(replace) 방문 기록은 쌓지 않는다. 추천과 같아지면 move를 지운다.
  const showSplit = (next) => {
    const same = next.join() === recommended.boundaries.join();
    const query = tripToSearchParams({
      places,
      startDate,
      endDate,
      moves: same ? [] : boundariesToMoves(next, startDate),
    });
    navigate(`/weather?${query}`, { replace: true });
  };

  // index번째 경계 = (index + 2)번째 여행지에 도착하는 날
  const canMove = (index, delta) =>
    moveBoundary(boundaries, index, delta, totalDays) !== null;
  const move = (index, delta) => {
    const next = moveBoundary(boundaries, index, delta, totalDays);
    if (!next) return;
    trackEvent({
      category: 'Trip Search',
      action: 'Move Boundary',
      label: places[index + 1].name,
      value: delta,
    });
    showSplit(next);
  };

  // 빼면 새 주소로 이동하므로 뒤로 가기로 되돌릴 수 있다. 남은 여행지끼리 일수를 다시 나눈다.
  const remove = (index) => {
    const rest = places.filter((_, i) => i !== index);
    trackEvent({
      category: 'Trip Search',
      action: 'Remove Destination',
      label: places[index].name,
      value: rest.length,
    });
    navigate(
      `/weather?${tripToSearchParams({ places: rest, startDate, endDate })}`,
    );
  };

  return (
    <>
      {error && <Toast message={ERROR_MESSAGE} type='error' />}

      <section
        className='card border-0 shadow-sm'
        aria-labelledby='itinerary-title'
      >
        <div className='card-body p-4 d-flex flex-column gap-3'>
          <header className='text-center'>
            <h2 id='itinerary-title' className='fs-3 fw-bold mb-0'>
              여행지 {places.length}곳 일정
            </h2>
            <p className='fw-semibold mb-0'>
              {formatKoreanRange(startDate, endDate)} · {totalDays}일
            </p>
          </header>

          {loading && (
            <div role='status' className='text-center'>
              <p className='mb-0'>
                <span
                  className='spinner-border spinner-border-sm text-primary me-2'
                  aria-hidden='true'
                />
                여행지 {Math.min(loadedCount + 1, places.length)}/
                {places.length} 날씨를 불러오는 중이에요…
              </p>
              <p className='small text-body-secondary mb-0'>
                먼 날짜는 과거 {CLIMATE_YEARS}년 기록을 모으느라 여행지마다 몇
                초 걸릴 수 있어요.
              </p>
            </div>
          )}

          {error && (
            <p className='small text-body-secondary text-center mb-0'>
              {ERROR_MESSAGE}
            </p>
          )}

          {segments && (
            <>
              {/* aria-live: 이동하는 날을 옮길 때마다 바뀐 합계를 스크린리더가 읽어 준다. */}
              <div
                className='rounded-3 bg-body-tertiary p-2 text-center'
                aria-live='polite'
              >
                <p className='fs-5 mb-0'>
                  {totalDays}일 중 비 오는 날 <strong>{rainyDays}일</strong> (
                  {rainyPercent(rainyDays, totalDays)}%)
                </p>
                <p className='small text-body-secondary mb-0'>
                  {!adjusted &&
                    '비 오는 날이 가장 적어지게 여행지별 일수를 나눴어요.'}
                  {adjusted &&
                    (moreRain > 0
                      ? `직접 조정한 일정이에요. 추천 나눔보다 비 오는 날이 ${moreRain}일 많아요.`
                      : '직접 조정한 일정이에요. 추천 나눔과 비 오는 날 수가 같아요.')}
                </p>
              </div>
              {adjusted && (
                <button
                  type='button'
                  className='btn btn-sm btn-outline-primary align-self-center'
                  onClick={() => {
                    trackEvent({
                      category: 'Trip Search',
                      action: 'Reset Split',
                    });
                    showSplit(recommended.boundaries);
                  }}
                >
                  추천으로 되돌리기
                </button>
              )}

              {/* 일수 비율 막대. 같은 내용을 아래 목록이 글로 알려주므로 스크린리더에는 숨긴다. */}
              <div
                className='d-flex gap-1 rounded-3 overflow-hidden'
                aria-hidden='true'
              >
                {segments.map((segment, i) => (
                  <div
                    key={i}
                    className={`${PLACE_COLORS[i]} small fw-semibold text-center text-truncate px-1 py-2`}
                    style={{ flex: `${segment.total} 1 0` }}
                    title={`${places[i].name} ${segment.total}일`}
                  >
                    {places[i].name} {segment.total}일
                  </div>
                ))}
              </div>
            </>
          )}

          <ol className='list-unstyled d-flex flex-column gap-2 mb-0'>
            {places.map((place, i) => {
              const segment = segments?.[i];
              return (
                <li key={i} className='d-flex flex-column gap-2'>
                  {/* 2번째 여행지부터: 앞 여행지에서 이 여행지로 이동하는 날을 하루씩 옮긴다. */}
                  {segment && i > 0 && (
                    <div className='d-flex flex-wrap align-items-center gap-2 small ps-4'>
                      <span className='text-body-secondary'>
                        <span aria-hidden='true'>↓ </span>
                        {formatMonthDay(segment.days[0].date)} 이동
                      </span>
                      <div className='btn-group btn-group-sm'>
                        <button
                          type='button'
                          className='btn btn-outline-secondary'
                          aria-label={`${place.name}에 하루 일찍 도착`}
                          disabled={!canMove(i - 1, -1)}
                          onClick={() => move(i - 1, -1)}
                        >
                          ◀ 하루 일찍 이동
                        </button>
                        <button
                          type='button'
                          className='btn btn-outline-secondary'
                          aria-label={`${place.name}에 하루 늦게 도착`}
                          disabled={!canMove(i - 1, 1)}
                          onClick={() => move(i - 1, 1)}
                        >
                          하루 늦게 이동 ▶
                        </button>
                      </div>
                    </div>
                  )}
                  <div className='d-flex align-items-center gap-2'>
                    <span
                      className={`badge rounded-pill ${PLACE_COLORS[i]}`}
                      aria-hidden='true'
                    >
                      {i + 1}
                    </span>
                    <div className='flex-grow-1'>
                      <span className='fw-semibold'>{place.name}</span>{' '}
                      <span className='small text-body-secondary'>
                        {describePlace(place)}
                      </span>
                      {segment && (
                        <span className='d-block small'>
                          {formatSegmentDates(segment)} · {segment.total}일 · 비
                          오는 날 {segment.rainy}일
                        </span>
                      )}
                    </div>
                    <button
                      type='button'
                      className='btn btn-sm btn-outline-secondary flex-shrink-0'
                      aria-label={`${place.name} 삭제`}
                      onClick={() => remove(i)}
                    >
                      삭제
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className='small text-body-secondary mb-0'>
            순서는 추가한 순서 그대로예요. 이동하는 날은 도착하는 여행지의 날로
            셌어요.
          </p>

          <div className='border-top pt-3'>
            <AddDestination
              places={places}
              startDate={startDate}
              endDate={endDate}
            />
          </div>
        </div>
      </section>

      {segments?.map((segment, i) => (
        <TripDayList
          key={i}
          place={places[i]}
          days={segment.days}
          showAlternatives={false}
        />
      ))}
    </>
  );
}
