import { useState } from 'react';
import { MAX_DAYS_AHEAD } from '../constants';
import { addDays, todayISO } from '../utils/date';
import { trackEvent } from '../utils/analytics';
import { LocationSearch } from './LocationSearch';
import { INPUT_CLASS } from './styles';

const LABEL_CLASS = 'mb-1 block text-left text-sm font-semibold';

/** 여행지와 날짜를 입력받아 onSubmit({ place, startDate, endDate })를 부른다. */
export function TripForm({ onSubmit }) {
  const [place, setPlace] = useState(null);
  const [date, setDate] = useState('');

  const today = todayISO();
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  const isDateValid = date >= today && date <= maxDate;
  const canSubmit = !!place && isDateValid;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({ place, startDate: date, endDate: date });
    trackEvent({
      category: 'Trip Search',
      action: 'Search',
      label: place.name,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end'
    >
      <div>
        <label htmlFor='trip-location' className={LABEL_CLASS}>
          여행지
        </label>
        <LocationSearch
          inputId='trip-location'
          selectedPlace={place}
          onSelect={setPlace}
        />
      </div>

      <div>
        <label htmlFor='trip-date' className={LABEL_CLASS}>
          날짜
        </label>
        <input
          id='trip-date'
          type='date'
          className={INPUT_CLASS}
          min={today}
          max={maxDate}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <button
        type='submit'
        disabled={!canSubmit}
        className='rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400 dark:disabled:bg-gray-600'
      >
        날씨 확인
      </button>
    </form>
  );
}
