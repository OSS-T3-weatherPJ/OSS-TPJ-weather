import { useRef, useState } from 'react';
import { MAX_DAYS_AHEAD } from '../constants';
import { addDays, todayISO } from '../utils/date';
import { trackEvent } from '../utils/analytics';
import { LocationSearch } from './LocationSearch';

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
 * initialPlace, initialDate: 결과 페이지에서 주소의 여행 정보로 폼을 미리 채울 때 쓴다.
 */
export function TripForm({ initialPlace = null, initialDate = '', onSubmit }) {
  const [inputs, setInputs] = useState({
    place: initialPlace,
    date: initialDate,
  });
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
    // Bootstrap grid: 좁은 화면에서는 한 줄에 하나씩, sm 이상에서는 여행지 8칸 + 날짜 4칸.
    <form noValidate onSubmit={handleSubmit} className='row g-3'>
      <div className='col-12 col-sm-8'>
        <label htmlFor='trip-location' className='form-label fw-semibold'>
          여행지
        </label>
        <LocationSearch
          inputId='trip-location'
          inputRef={placeRef}
          selectedPlace={place}
          onSelect={handlePlaceSelect}
          className={errors.place ? 'is-invalid' : ''}
          required
          aria-invalid={!!errors.place}
          aria-describedby={errors.place ? 'trip-location-error' : undefined}
        />
        {/* 입력창이 자동완성 상자 안에 있어서 d-block으로 직접 보이게 한다. */}
        {errors.place && (
          <div id='trip-location-error' className='invalid-feedback d-block'>
            {errors.place}
          </div>
        )}
      </div>

      <div className='col-12 col-sm-4'>
        <label htmlFor='trip-date' className='form-label fw-semibold'>
          날짜
        </label>
        <input
          ref={dateRef}
          id='trip-date'
          name='date'
          type='date'
          required
          className={`form-control ${errors.date ? 'is-invalid' : ''}`}
          min={today}
          max={maxDate}
          value={date}
          onChange={handleChange}
          aria-invalid={!!errors.date}
          aria-describedby={errors.date ? 'trip-date-error' : undefined}
        />
        {errors.date && (
          <div id='trip-date-error' className='invalid-feedback'>
            {errors.date}
          </div>
        )}
      </div>

      <div className='col-12 d-grid'>
        <button type='submit' className='btn btn-primary fw-semibold'>
          날씨 확인
        </button>
      </div>
    </form>
  );
}
