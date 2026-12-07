import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DayWeatherCard } from '../components/DayWeatherCard';
import { HourlyForecast } from '../components/HourlyForecast';
import { Toast } from '../components/Toast';
import { TripDayList } from '../components/TripDayList';
import { TripSearch } from '../components/TripSearch';
import { useTripWeather } from '../hooks/useTripWeather';
import { parseTripParams } from '../utils/tripParams';

const ERROR_MESSAGE =
  '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

/**
 * 결과 화면(/weather?name=…&lat=…&lon=…&start=…&end=…).
 * 여행 정보를 주소에서 읽기 때문에 새로고침하거나 링크를 공유해도 같은 결과가 나온다.
 * 하루 여행이면 큰 카드를, 여러 날이면 날짜별 한 줄 목록을 보여준다.
 */
export function WeatherPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.toString();

  // 주소(query)가 바뀔 때만 trip을 새로 만든다.
  // 렌더링마다 새 객체를 만들면 useTripWeather의 useEffect가 계속 다시 실행된다.
  const {
    place,
    startDate,
    endDate,
    error: addressError,
  } = useMemo(() => parseTripParams(new URLSearchParams(query)), [query]);
  const trip = useMemo(
    () => (addressError ? null : { place, startDate, endDate }),
    [place, startDate, endDate, addressError],
  );

  const { days, loading, error } = useTripWeather(trip);
  const day = days?.length === 1 ? days[0] : null;

  return (
    <div className='d-flex flex-column gap-3'>
      {/* key: 뒤로 가기 등으로 주소가 바뀌면 폼을 그 주소의 값으로 다시 채운다. */}
      <TripSearch
        key={query}
        initialPlace={place}
        initialStartDate={startDate}
        initialEndDate={endDate}
      />

      {addressError && (
        <div role='alert' className='alert alert-warning shadow-sm mb-0'>
          {addressError}
        </div>
      )}

      {error && <Toast message={ERROR_MESSAGE} type='error' />}

      {loading && (
        <div role='status' className='card border-0 shadow-sm'>
          <div className='card-body p-4 text-center'>
            <div
              className='spinner-border text-primary mb-2'
              aria-hidden='true'
            />
            <p className='mb-0'>날씨를 불러오는 중이에요…</p>
            <p className='small text-body-secondary mb-0'>
              먼 날짜는 과거 10년 기록을 모으느라 몇 초 걸릴 수 있어요.
            </p>
          </div>
        </div>
      )}

      {trip && day && (
        <section className='card border-0 shadow-sm'>
          <div className='card-body p-4 d-flex flex-column gap-4'>
            <DayWeatherCard place={trip.place} day={day} />
            {day.source === 'forecast' && <HourlyForecast hours={day.hourly} />}
          </div>
        </section>
      )}

      {/* key: 다른 기간으로 바뀌면 펼쳐 둔 줄을 모두 접는다.
          같은 부모 안에서 key가 겹치면 안 되므로 TripSearch의 key와 다르게 만든다. */}
      {trip && days?.length > 1 && (
        <TripDayList key={`days:${query}`} place={trip.place} days={days} />
      )}
    </div>
  );
}
