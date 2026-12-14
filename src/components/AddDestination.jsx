import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MAX_DESTINATIONS } from '../constants';
import { trackEvent } from '../utils/analytics';
import { diffDays } from '../utils/date';
import { tripToSearchParams } from '../utils/tripParams';
import { CountrySearch } from './CountrySearch';
import { LocationSearch } from './LocationSearch';

const COUNTRY_ERROR = '나라를 입력한 뒤 목록에서 골라 주세요.';
const PLACE_ERROR = '지역을 입력한 뒤 목록에서 골라 주세요.';

/**
 * 결과 화면에서 여행지를 하나 더한다. [+ 여행지 추가]를 누르면 나라·지역 칸이 열린다.
 * 전체 여행 기간은 그대로 두고 마지막 여행지 뒤에 붙인다. 여행지별 일수는 결과 화면이 다시 나눈다.
 * 새 주소로 이동하므로 뒤로 가기로 더하기 전 일정에 돌아갈 수 있다.
 *
 * places: 지금 일정의 여행지(가는 순서대로), startDate, endDate: 전체 여행 기간
 */
export function AddDestination({ places, startDate, endDate }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState(null);
  const [place, setPlace] = useState(null);
  const [errors, setErrors] = useState({ country: '', place: '' });
  const countryRef = useRef(null);
  const placeRef = useRef(null);
  const totalDays = diffDays(startDate, endDate) + 1;

  // 여행지마다 하루 이상 머물러야 하므로 여행지 수는 일수를 넘을 수 없다.
  if (places.length >= MAX_DESTINATIONS) {
    return (
      <p className='small text-body-secondary mb-0'>
        여행지는 최대 {MAX_DESTINATIONS}곳까지 넣을 수 있어요.
      </p>
    );
  }
  if (places.length >= totalDays) {
    return (
      <p className='small text-body-secondary mb-0'>
        여행 기간이 {totalDays}일이라 여행지를 더 넣을 수 없어요. 여행지마다
        하루 이상 머무르므로, 기간을 늘리면 더할 수 있어요.
      </p>
    );
  }

  if (!open) {
    return (
      <div className='d-flex flex-wrap align-items-center justify-content-between gap-2'>
        <p className='small text-body-secondary mb-0'>
          {places.length === 1
            ? '다른 도시도 들르나요? 여행지를 더하면 비가 적게 오도록 여행지별 일수를 나눠 드려요.'
            : '여행지를 더하면 일수를 다시 나눠요.'}
        </p>
        <button
          type='button'
          className='btn btn-sm btn-outline-primary'
          onClick={() => setOpen(true)}
        >
          + 여행지 추가
        </button>
      </div>
    );
  }

  const close = () => {
    setOpen(false);
    setCountry(null);
    setPlace(null);
    setErrors({ country: '', place: '' });
  };

  const handleCountrySelect = (selected) => {
    setCountry(selected);
    setPlace(null);
    setErrors((prev) =>
      selected ? { country: '', place: '' } : { ...prev, place: '' },
    );
  };

  const handlePlaceSelect = (selected) => {
    setPlace(selected);
    if (selected) setErrors((prev) => ({ ...prev, place: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {
      country: country ? '' : COUNTRY_ERROR,
      place: !country || place ? '' : PLACE_ERROR,
    };
    setErrors(nextErrors);
    if (nextErrors.country) {
      countryRef.current.focus();
      return;
    }
    if (nextErrors.place) {
      placeRef.current.focus();
      return;
    }

    const next = [...places, place];
    trackEvent({
      category: 'Trip Search',
      action: 'Add Destination',
      label: place.name,
      value: next.length,
    });
    navigate(
      `/weather?${tripToSearchParams({ places: next, startDate, endDate })}`,
    );
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className='row g-2'
      aria-label='여행지 추가'
    >
      <div className='col-12 col-md-5'>
        <label htmlFor='add-country' className='form-label small fw-semibold'>
          추가할 나라
        </label>
        <CountrySearch
          inputId='add-country'
          inputRef={countryRef}
          selectedCountry={country}
          onSelect={handleCountrySelect}
          className={errors.country ? 'is-invalid' : ''}
          // 버튼을 눌러 칸을 연 직후라 바로 입력할 수 있게 한다.
          autoFocus
          aria-invalid={!!errors.country}
          aria-describedby={errors.country ? 'add-country-error' : undefined}
        />
        {errors.country && (
          <div id='add-country-error' className='invalid-feedback d-block'>
            {errors.country}
          </div>
        )}
      </div>
      <div className='col-12 col-md-7'>
        <label htmlFor='add-location' className='form-label small fw-semibold'>
          추가할 지역
        </label>
        <LocationSearch
          key={country?.code ?? ''}
          countryCode={country?.code ?? ''}
          inputId='add-location'
          inputRef={placeRef}
          selectedPlace={place}
          onSelect={handlePlaceSelect}
          className={errors.place ? 'is-invalid' : ''}
          aria-invalid={!!errors.place}
          aria-describedby={errors.place ? 'add-location-error' : undefined}
        />
        {errors.place && (
          <div id='add-location-error' className='invalid-feedback d-block'>
            {errors.place}
          </div>
        )}
      </div>
      <div className='col-12 d-flex justify-content-end gap-2'>
        <button
          type='button'
          className='btn btn-sm btn-outline-secondary'
          onClick={close}
        >
          취소
        </button>
        <button type='submit' className='btn btn-sm btn-primary'>
          추가
        </button>
      </div>
    </form>
  );
}
