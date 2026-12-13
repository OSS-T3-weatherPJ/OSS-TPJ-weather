import { CLIMATE_YEARS } from '../constants';
import { useTripWeather } from '../hooks/useTripWeather';
import { isRainyDay } from '../utils/rain';
import { AlternativePeriods } from './AlternativePeriods';
import { DayWeatherCard } from './DayWeatherCard';
import { HourlyForecast } from './HourlyForecast';
import { Toast } from './Toast';
import { TripDayList } from './TripDayList';

const ERROR_MESSAGE =
  '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

/**
 * 여행 기간의 날씨 결과. 하루 여행이면 큰 카드를, 여러 날이면 날짜별 한 줄 목록을 보여준다.
 * WeatherPage가 주소마다 key를 달리 줘서, 주소가 바뀌면 빈 상태에서 새로 시작한다.
 * 그래서 새 기간의 날씨가 오기 전에 이전 기간의 날씨로 추천을 계산하는 일이 없다.
 */
export function TripResult({ trip }) {
  const { days, loading, error } = useTripWeather(trip);
  const { place, startDate, endDate } = trip;
  const day = days?.length === 1 ? days[0] : null;

  return (
    <>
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
              먼 날짜는 과거 {CLIMATE_YEARS}년 기록을 모으느라 몇 초 걸릴 수
              있어요.
            </p>
          </div>
        </div>
      )}

      {day && (
        <section className='card border-0 shadow-sm'>
          <div className='card-body p-4 d-flex flex-column gap-4'>
            <DayWeatherCard place={place} day={day} />
            {isRainyDay(day) && (
              <AlternativePeriods
                place={place}
                startDate={startDate}
                endDate={endDate}
              />
            )}
            {day.source === 'forecast' && <HourlyForecast hours={day.hourly} />}
          </div>
        </section>
      )}

      {days?.length > 1 && <TripDayList place={place} days={days} />}
    </>
  );
}
