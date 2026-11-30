import { useState } from 'react';
import { useTripWeather } from '../hooks/useTripWeather';
import { DayWeatherCard } from './DayWeatherCard';
import { HourlyForecast } from './HourlyForecast';
import { Toast } from './Toast';
import { TripForm } from './TripForm';
import { CARD_CLASS } from './styles';

const ERROR_MESSAGE =
  '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

export function TripWeather() {
  const [trip, setTrip] = useState(null);
  const { data: days, isLoading, isError } = useTripWeather(trip);
  const day = days?.[0];

  return (
    <div className='flex flex-col gap-4'>
      <section className={CARD_CLASS} aria-label='여행 정보 입력'>
        <TripForm onSubmit={setTrip} />
      </section>

      {isError && <Toast message={ERROR_MESSAGE} type='error' />}

      {!trip && (
        <p className='rounded-lg bg-white/70 p-4 text-center dark:bg-gray-800/70'>
          여행지와 날짜를 입력하면 그날의 날씨를 알려드려요.
          <br />
          16일 안의 날짜는 예보로, 그보다 먼 날짜는 과거 기록으로 예상해요.
        </p>
      )}

      {isLoading && (
        <p role='status' className={`${CARD_CLASS} text-center`}>
          날씨를 불러오는 중이에요…
          <br />
          <span className='text-sm text-gray-600 dark:text-gray-300'>
            먼 날짜는 과거 10년 기록을 모으느라 몇 초 걸릴 수 있어요.
          </span>
        </p>
      )}

      {trip && day && (
        <section className={`${CARD_CLASS} flex flex-col gap-6`}>
          <DayWeatherCard place={trip.place} day={day} />
          {day.source === 'forecast' && <HourlyForecast hours={day.hourly} />}
        </section>
      )}
    </div>
  );
}
