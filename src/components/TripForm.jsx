import { useRef, useState } from 'react';
import { MAX_DAYS_AHEAD, MAX_TRIP_DAYS } from '../constants';
import { addDays, diffDays, todayISO } from '../utils/date';
import { trackEvent } from '../utils/analytics';
import { LocationSearch } from './LocationSearch';

const PLACE_ERROR = '여행지를 입력한 뒤 목록에서 골라 주세요.';

function dateError(validity, field, maxEndDate, maxDate) {
  if (validity.badInput) return '날짜를 끝까지 입력해 주세요.';
  if (validity.valueMissing) return '날짜를 골라 주세요.';
  if (validity.rangeUnderflow) {
    return field === 'endDate'
      ? '종료일은 시작일이나 그 이후 날짜로 골라 주세요.'
      : '오늘이나 그 이후 날짜를 골라 주세요.';
  }
  if (validity.rangeOverflow) {
    if (field === 'endDate' && maxEndDate < maxDate) {
      return `여행 기간은 최대 ${MAX_TRIP_DAYS}일까지 선택할 수 있어요.`;
    }
    return `오늘부터 ${MAX_DAYS_AHEAD}일 안의 날짜를 골라 주세요.`;
  }
  return '날짜를 다시 확인해 주세요.';
}

/** 여행지와 기간을 입력받아 onSubmit({ place, startDate, endDate })를 부른다. */
export function TripForm({
  initialPlace = null,
  initialStartDate = '',
  initialEndDate = initialStartDate,
  onSubmit,
}) {
  const [inputs, setInputs] = useState({
    place: initialPlace,
    startDate: initialStartDate,
    endDate: initialEndDate,
  });
  const [errors, setErrors] = useState({
    place: '',
    startDate: '',
    endDate: '',
  });

  const placeRef = useRef(null);
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  const { place, startDate, endDate } = inputs;
  const today = todayISO();
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  const maxEndDate = startDate
    ? [addDays(startDate, MAX_TRIP_DAYS - 1), maxDate].sort()[0]
    : maxDate;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setInputs((values) => {
      const next = { ...values, [name]: value };

      if (name === 'startDate' && value && next.endDate) {
        if (next.endDate < value) {
          next.endDate = value;
        } else if (diffDays(value, next.endDate) + 1 > MAX_TRIP_DAYS) {
          next.endDate = addDays(value, MAX_TRIP_DAYS - 1);
        }
      }

      return next;
    });

    setErrors((previous) => ({
      ...previous,
      [name]: '',
      ...(name === 'startDate' ? { endDate: '' } : {}),
    }));
  };

  const handlePlaceSelect = (selected) => {
    setInputs((values) => ({ ...values, place: selected }));
    if (selected) setErrors((previous) => ({ ...previous, place: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = {
      place: place ? '' : PLACE_ERROR,
      startDate: startDateRef.current.checkValidity()
        ? ''
        : dateError(startDateRef.current.validity, 'startDate', maxEndDate, maxDate),
      endDate: endDateRef.current.checkValidity()
        ? ''
        : dateError(endDateRef.current.validity, 'endDate', maxEndDate, maxDate),
    };
    setErrors(nextErrors);

    if (nextErrors.place) {
      placeRef.current.focus();
      return;
    }
    if (nextErrors.startDate) {
      startDateRef.current.focus();
      return;
    }
    if (nextErrors.endDate) {
      endDateRef.current.focus();
      return;
    }

    onSubmit({ place, startDate, endDate });
    trackEvent({
      category: 'Trip Search',
      action: 'Search',
      label: place.name,
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className='row g-3'>
      <div className='col-12 col-md-4'>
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
        {errors.place && (
          <div id='trip-location-error' className='invalid-feedback d-block'>
            {errors.place}
          </div>
        )}
      </div>

      <div className='col-12 col-md-4'>
        <label htmlFor='trip-start-date' className='form-label fw-semibold'>
          시작일
        </label>
        <input
          ref={startDateRef}
          id='trip-start-date'
          name='startDate'
          type='date'
          required
          className={`form-control ${errors.startDate ? 'is-invalid' : ''}`}
          min={today}
          max={maxDate}
          value={startDate}
          onChange={handleChange}
          aria-invalid={!!errors.startDate}
          aria-describedby={errors.startDate ? 'trip-start-error' : undefined}
        />
        {errors.startDate && (
          <div id='trip-start-error' className='invalid-feedback'>
            {errors.startDate}
          </div>
        )}
      </div>

      <div className='col-12 col-md-4'>
        <label htmlFor='trip-end-date' className='form-label fw-semibold'>
          종료일
        </label>
        <input
          ref={endDateRef}
          id='trip-end-date'
          name='endDate'
          type='date'
          required
          className={`form-control ${errors.endDate ? 'is-invalid' : ''}`}
          min={startDate || today}
          max={maxEndDate}
          value={endDate}
          onChange={handleChange}
          aria-invalid={!!errors.endDate}
          aria-describedby={errors.endDate ? 'trip-end-error' : undefined}
        />
        {errors.endDate && (
          <div id='trip-end-error' className='invalid-feedback'>
            {errors.endDate}
          </div>
        )}
      </div>

      <div className='col-12 d-grid'>
        <button type='submit' className='btn btn-primary fw-semibold'>
          여행 날씨 확인
        </button>
      </div>
    </form>
  );
}