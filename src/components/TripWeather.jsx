import { useState } from 'react';
import { useTripWeather } from '../hooks/useTripWeather';
import { DayWeatherCard } from './DayWeatherCard';
import { HourlyForecast } from './HourlyForecast';
import { Toast } from './Toast';
import { TripForm } from './TripForm';

const ERROR_MESSAGE =
  '날씨 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

export function TripWeather() {
  const [trip, setTrip] = useState(null);
  const { days, loading, error } = useTripWeather(trip);
  const day = days?.[0];

  return (
    <div className='d-flex flex-column gap-3'>
      <section className='card border-0 shadow-sm' aria-label='여행 정보 입력'>
        <div className='card-body p-4'>
          <TripForm onSubmit={setTrip} />
        </div>
      </section>

      {error && <Toast message={ERROR_MESSAGE} type='error' />}

      {!trip && (
        <p className='rounded-3 bg-body bg-opacity-75 p-3 text-center mb-0'>
          여행지와 날짜를 입력하면 그날의 날씨를 알려드려요.
          <br />
          16일 안의 날짜는 예보로, 그보다 먼 날짜는 과거 기록으로 예상해요.
        </p>
      )}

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
    </div>
  );
}
