import { useRef, useState } from 'react';
import { MAX_DAYS_AHEAD } from '../constants';
import { addDays, todayISO } from '../utils/date';
import { trackEvent } from '../utils/analytics';
import { LocationSearch } from './LocationSearch';
import { INPUT_CLASS } from './styles';

const LABEL_CLASS = 'mb-1 block text-left text-sm font-semibold';
const ERROR_CLASS = 'mt-1 text-left text-sm text-red-700 dark:text-red-300';

const PLACE_ERROR = '여행지를 입력한 뒤 목록에서 골라 주세요.';

/** 날짜 입력창의 validity(브라우저 기본 검증 결과)를 안내 문구로 바꾼다. */
function dateError(validity) {
  if (validity.badInput) return '날짜를 끝까지 입력해 주세요.';
  if (validity.valueMissing) return '날짜를 골라 주세요.';
  if (validity.rangeUnderflow) return '오늘이나 그 이후 날짜를 골라 주세요.';
  if (validity.rangeOverflow) {
    return `오늘부터 ${MAX_DAYS_AHEAD}일 안의 날짜를 골라 주세요.`;
  }
  return '날짜를 다시 확인해 주세요.';
}

/**
 * 여행지와 날짜를 입력받아 onSubmit({ place, startDate, endDate })를 부른다.
 *
 * 수업 예제처럼 입력값을 inputs 객체 하나로 관리한다.
 * 버튼은 항상 누를 수 있고, 제출할 때 검사해서 틀린 칸 아래에 안내를 띄우고 그 칸에 focus한다.
 */
export function TripForm({ onSubmit }) {
  const [inputs, setInputs] = useState({ place: null, date: '' });
  const [errors, setErrors] = useState({ place: '', date: '' });
  const placeRef = useRef(null);
  const dateRef = useRef(null);
  const { place, date } = inputs;

  const today = todayISO();
  const maxDate = addDays(today, MAX_DAYS_AHEAD);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs((values) => ({ ...values, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // 여행지는 글자가 아니라 목록에서 고른 장소 객체라서 LocationSearch가 따로 알려준다.
  const handlePlaceSelect = (selected) => {
    setInputs((values) => ({ ...values, place: selected }));
    if (selected) setErrors((prev) => ({ ...prev, place: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 여행지 칸은 글자가 있어도 목록에서 고르지 않았으면 틀린 것이라 place로 검사한다.
    // 날짜 칸은 required·min·max 속성을 브라우저가 checkValidity()로 검사한다.
    const nextErrors = {
      place: place ? '' : PLACE_ERROR,
      date: dateRef.current.checkValidity()
        ? ''
        : dateError(dateRef.current.validity),
    };
    setErrors(nextErrors);

    if (nextErrors.place) {
      placeRef.current.focus();
      return;
    }
    if (nextErrors.date) {
      dateRef.current.focus();
      return;
    }

    onSubmit({ place, startDate: date, endDate: date });
    trackEvent({
      category: 'Trip Search',
      action: 'Search',
      label: place.name,
    });
  };

  return (
    // noValidate: 브라우저 말풍선 대신 직접 만든 안내 문구를 보여준다.
    // 날짜 칸 너비를 고정해서 안내 문구가 나타나도 여행지 칸 너비가 바뀌지 않게 한다.
    <form
      noValidate
      onSubmit={handleSubmit}
      className='grid gap-4 sm:grid-cols-[1fr_11rem_auto] sm:items-start'
    >
      <div>
        <label htmlFor='trip-location' className={LABEL_CLASS}>
          여행지
        </label>
        <LocationSearch
          inputId='trip-location'
          inputRef={placeRef}
          selectedPlace={place}
          onSelect={handlePlaceSelect}
          required
          aria-invalid={!!errors.place}
          aria-describedby={errors.place ? 'trip-location-error' : undefined}
        />
        {errors.place && (
          <p id='trip-location-error' className={ERROR_CLASS}>
            {errors.place}
          </p>
        )}
      </div>

      <div>
        <label htmlFor='trip-date' className={LABEL_CLASS}>
          날짜
        </label>
        <input
          ref={dateRef}
          id='trip-date'
          name='date'
          type='date'
          required
          className={INPUT_CLASS}
          min={today}
          max={maxDate}
          value={date}
          onChange={handleChange}
          aria-invalid={!!errors.date}
          aria-describedby={errors.date ? 'trip-date-error' : undefined}
        />
        {errors.date && (
          <p id='trip-date-error' className={ERROR_CLASS}>
            {errors.date}
          </p>
        )}
      </div>

      {/* sm:mt-6은 라벨 높이만큼 내려서 버튼을 입력창과 같은 줄에 맞춘다. */}
      <button
        type='submit'
        className='rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 sm:mt-6'
      >
        날씨 확인
      </button>
    </form>
  );
}
