import { useRef, useState } from 'react';
import { MAX_DAYS_AHEAD, MAX_TRIP_DAYS } from '../constants';
import { addDays, diffDays, todayISO } from '../utils/date';
import { trackEvent } from '../utils/analytics';
import { findCountry } from '../utils/countries';
import { CountrySearch } from './CountrySearch';
import { LocationSearch } from './LocationSearch';

const COUNTRY_ERROR = '나라를 입력한 뒤 목록에서 골라 주세요.';
const PLACE_ERROR = '지역을 입력한 뒤 목록에서 골라 주세요.';
const FAR_DATE_ERROR = `오늘부터 ${MAX_DAYS_AHEAD}일 안의 날짜를 골라 주세요.`;

/**
 * 날짜 입력창의 validity(브라우저 기본 검증 결과)를 안내 문구로 바꾼다.
 * messages: 칸마다 다른 안내 { missing, underflow, overflow }
 */
function dateError(validity, messages) {
  if (validity.badInput) return '날짜를 끝까지 입력해 주세요.';
  if (validity.valueMissing) return messages.missing;
  if (validity.rangeUnderflow) return messages.underflow;
  if (validity.rangeOverflow) return messages.overflow;
  return '날짜를 다시 확인해 주세요.';
}

/** 종료일이 시작일부터 minDays일 이상, MAX_TRIP_DAYS일 안에 있는지 */
function fitsTrip(startDate, endDate, minDays) {
  return (
    !!endDate &&
    endDate >= addDays(startDate, minDays - 1) &&
    diffDays(startDate, endDate) < MAX_TRIP_DAYS
  );
}

/**
 * 나라, 지역, 기간을 입력받아 onSubmit({ place, startDate, endDate })를 부른다.
 *
 * 수업 예제처럼 입력값을 inputs 객체 하나로 관리한다.
 * 버튼은 항상 누를 수 있고, 제출할 때 검사해서 틀린 칸 아래에 안내를 띄우고 그 칸에 focus한다.
 * initialPlace, initialStartDate, initialEndDate: 결과 페이지에서 주소의 여행 정보로 폼을 미리 채울 때 쓴다.
 * 나라는 initialPlace.countryCode로 채우고, 나라를 모르면(옛 링크) 나라와 지역을 모두 비워서 다시 고르게 한다.
 * minTripDays: 여행 기간의 최소 일수. 여행지가 여러 곳이면 여행지마다 하루 이상 머물도록 여행지 수를 넘긴다.
 */
export function TripForm({
  initialPlace = null,
  initialStartDate = '',
  initialEndDate = '',
  minTripDays = 1,
  onSubmit,
}) {
  const [inputs, setInputs] = useState(() => {
    const country = findCountry(initialPlace?.countryCode);
    return {
      country,
      place: country ? initialPlace : null,
      startDate: initialStartDate,
      endDate: initialEndDate,
    };
  });
  const [errors, setErrors] = useState({
    country: '',
    place: '',
    startDate: '',
    endDate: '',
  });
  const countryRef = useRef(null);
  const placeRef = useRef(null);
  const startRef = useRef(null);
  const endRef = useRef(null);
  const { country, place, startDate, endDate } = inputs;

  const today = todayISO();
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  // 종료일 칸은 시작일부터 MAX_TRIP_DAYS일 안, 그리고 오늘부터 MAX_DAYS_AHEAD일 안에서 고른다.
  const tripLastDate = startDate
    ? addDays(startDate, MAX_TRIP_DAYS - 1)
    : maxDate;
  const endMax = tripLastDate < maxDate ? tripLastDate : maxDate;
  const endMin = addDays(startDate || today, minTripDays - 1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setInputs((values) => {
      const next = { ...values, [name]: value };
      // 시작일을 바꿨는데 종료일이 비었거나 기간에 맞지 않으면 종료일을 가장 짧은 기간에 맞춘다
      // (여행지가 한 곳이면 시작일, 여러 곳이면 여행지 수만큼의 날).
      // 연도를 한 자리씩 입력하는 동안에는 0002-12-20처럼 고를 수 없는 날짜가 잠깐 들어온다.
      // 그 값으로 종료일을 덮어쓰지 않도록, 고를 수 있는 시작일일 때만 맞춘다.
      const selectable = value >= today && value <= maxDate;
      if (
        name === 'startDate' &&
        selectable &&
        !fitsTrip(value, values.endDate, minTripDays)
      ) {
        next.endDate = addDays(value, minTripDays - 1);
      }
      return next;
    });
    setErrors((prev) =>
      name === 'startDate'
        ? { ...prev, startDate: '', endDate: '' }
        : { ...prev, [name]: '' },
    );
  };

  // 나라와 지역은 글자가 아니라 목록에서 고른 객체라서 CountrySearch, LocationSearch가 따로 알려준다.
  // 나라가 바뀌면 그 나라에 없는 지역이 남지 않도록 고른 지역을 비운다.
  const handleCountrySelect = (selected) => {
    setInputs((values) => ({ ...values, country: selected, place: null }));
    setErrors((prev) =>
      selected ? { ...prev, country: '', place: '' } : { ...prev, place: '' },
    );
  };

  const handlePlaceSelect = (selected) => {
    setInputs((values) => ({ ...values, place: selected }));
    if (selected) setErrors((prev) => ({ ...prev, place: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // 나라·지역 칸은 글자가 있어도 목록에서 고르지 않았으면 틀린 것이라 country, place로 검사한다.
    // 지역 칸은 나라를 고른 뒤에만 입력할 수 있으므로, 나라가 없으면 나라 안내만 띄운다.
    // 날짜 칸은 required·min·max 속성을 브라우저가 checkValidity()로 검사한다.
    const startInput = startRef.current;
    const endInput = endRef.current;
    const nextErrors = {
      country: country ? '' : COUNTRY_ERROR,
      place: !country || place ? '' : PLACE_ERROR,
      startDate: startInput.checkValidity()
        ? ''
        : dateError(startInput.validity, {
            missing: '시작일을 골라 주세요.',
            underflow: '오늘이나 그 이후 날짜를 골라 주세요.',
            overflow: FAR_DATE_ERROR,
          }),
      endDate: endInput.checkValidity()
        ? ''
        : dateError(endInput.validity, {
            missing: '종료일을 골라 주세요.',
            underflow:
              minTripDays > 1
                ? `여행지가 ${minTripDays}곳이라 시작일부터 ${minTripDays}일 이상이어야 해요. 여행지마다 하루 이상 머물러요.`
                : startDate
                  ? '시작일이나 그 이후 날짜를 골라 주세요.'
                  : '오늘이나 그 이후 날짜를 골라 주세요.',
            overflow:
              endMax === tripLastDate
                ? `여행 기간은 최대 ${MAX_TRIP_DAYS}일이에요. 시작일부터 ${MAX_TRIP_DAYS}일 안의 날짜를 골라 주세요.`
                : FAR_DATE_ERROR,
          }),
    };
    setErrors(nextErrors);

    // 틀린 칸이 여러 개면 화면 위쪽 칸부터 focus한다.
    if (nextErrors.country) {
      countryRef.current.focus();
      return;
    }
    if (nextErrors.place) {
      placeRef.current.focus();
      return;
    }
    if (nextErrors.startDate) {
      startInput.focus();
      return;
    }
    if (nextErrors.endDate) {
      endInput.focus();
      return;
    }

    onSubmit({ place, startDate, endDate });
    trackEvent({
      category: 'Trip Search',
      action: 'Search',
      label: place.name,
      value: diffDays(startDate, endDate) + 1,
    });
  };

  return (
    // noValidate: 브라우저 말풍선 대신 직접 만든 안내 문구를 보여준다.
    // Bootstrap grid: 좁은 화면에서는 나라·지역이 한 줄씩, md 이상에서는 나라·지역을 한 줄(5 + 7칸)에 놓는다.
    // 날짜 두 칸은 늘 한 줄(6 + 6칸)이다. 네 칸을 한 줄에 놓으면 나라 목록과 안내 문구가 잘린다.
    <form noValidate onSubmit={handleSubmit} className='row g-3'>
      <div className='col-12 col-md-5'>
        <label htmlFor='trip-country' className='form-label fw-semibold'>
          나라
        </label>
        <CountrySearch
          inputId='trip-country'
          inputRef={countryRef}
          selectedCountry={country}
          onSelect={handleCountrySelect}
          className={errors.country ? 'is-invalid' : ''}
          required
          aria-invalid={!!errors.country}
          aria-describedby={errors.country ? 'trip-country-error' : undefined}
        />
        {/* 입력창이 자동완성 상자 안에 있어서 d-block으로 직접 보이게 한다. */}
        {errors.country && (
          <div id='trip-country-error' className='invalid-feedback d-block'>
            {errors.country}
          </div>
        )}
      </div>

      <div className='col-12 col-md-7'>
        <label htmlFor='trip-location' className='form-label fw-semibold'>
          지역
        </label>
        {/* key: 나라가 바뀌면 지역 칸을 새로 만들어 입력 글자와 검색 결과를 비운다. */}
        <LocationSearch
          key={country?.code ?? ''}
          countryCode={country?.code ?? ''}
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

      <div className='col-6'>
        <label htmlFor='trip-start' className='form-label fw-semibold'>
          시작일
        </label>
        <input
          ref={startRef}
          id='trip-start'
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

      <div className='col-6'>
        <label htmlFor='trip-end' className='form-label fw-semibold'>
          종료일
        </label>
        <input
          ref={endRef}
          id='trip-end'
          name='endDate'
          type='date'
          required
          className={`form-control ${errors.endDate ? 'is-invalid' : ''}`}
          min={endMin}
          max={endMax}
          value={endDate}
          onChange={handleChange}
          aria-invalid={!!errors.endDate}
          aria-describedby={errors.endDate ? 'trip-end-error' : 'trip-end-help'}
        />
        {errors.endDate ? (
          <div id='trip-end-error' className='invalid-feedback'>
            {errors.endDate}
          </div>
        ) : (
          <div id='trip-end-help' className='form-text'>
            {minTripDays > 1
              ? `여행지 ${minTripDays}곳: ${minTripDays}일 이상`
              : '하루 여행은 시작일과 같게'}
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
