import { useId, useState } from 'react';
import { usePlaceSearch } from '../hooks/usePlaceSearch';
import { describePlace } from '../services/geocoding';

const formatPlace = (place) =>
  [place.name, describePlace(place)].filter(Boolean).join(', ');

/**
 * 여행지 자동완성 입력.
 * 사용자가 목록에서 장소를 고르면 onSelect(place), 다시 입력을 고치면 onSelect(null)을 부른다.
 *
 * inputRef: 폼이 입력창에 focus할 수 있게 연결하는 ref (함수 컴포넌트는 ref를 props로 받을 수 없어 이름을 바꿨다)
 * className: form-control에 더할 클래스 (예: 검증 실패 시 'is-invalid')
 * inputProps: required, aria-invalid처럼 입력창에 그대로 붙일 속성
 */
export function LocationSearch({
  inputId,
  inputRef,
  selectedPlace,
  onSelect,
  className = '',
  ...inputProps
}) {
  // 처음부터 장소가 정해져 있으면(결과 페이지) 그 장소 이름으로 입력창을 채운다.
  const [text, setText] = useState(() =>
    selectedPlace ? formatPlace(selectedPlace) : '',
  );
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();

  // 장소를 고른 뒤에는 입력창 글자('경주시, 경상북도, 대한민국')로 다시 검색하지 않는다.
  const { places, loading, error, enabled } = usePlaceSearch(
    selectedPlace ? '' : text,
  );

  const showPopup = isOpen && enabled && !selectedPlace;
  const showOptions = showPopup && places.length > 0;

  const choose = (place) => {
    onSelect(place);
    setText(formatPlace(place));
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleChange = (e) => {
    setText(e.target.value);
    setIsOpen(true);
    setActiveIndex(-1);
    if (selectedPlace) onSelect(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (!showOptions) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % places.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? places.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      // 목록이 열려 있으면 Enter는 폼 제출 대신 장소 선택으로 쓴다.
      e.preventDefault();
      choose(places[Math.max(activeIndex, 0)]);
    }
  };

  let status = null;
  if (showPopup && !showOptions) {
    if (loading) status = '검색 중…';
    else if (error) status = '검색에 실패했어요. 잠시 후 다시 시도해 주세요.';
    else status = '검색 결과가 없어요. 다른 이름으로 검색해 보세요.';
  }

  return (
    <div className='position-relative'>
      <input
        {...inputProps}
        ref={inputRef}
        id={inputId}
        type='text'
        role='combobox'
        aria-autocomplete='list'
        aria-expanded={showOptions}
        aria-controls={listId}
        aria-activedescendant={
          showOptions && activeIndex >= 0
            ? `${listId}-${activeIndex}`
            : undefined
        }
        autoComplete='off'
        placeholder='예: 경주, 제주시, 오사카'
        className={`form-control ${className}`}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
      />

      <ul
        id={listId}
        role='listbox'
        hidden={!showOptions}
        className='place-popup place-options list-group shadow'
      >
        {places.map((place, index) => (
          <li
            key={place.id}
            id={`${listId}-${index}`}
            role='option'
            aria-selected={index === activeIndex}
            className={`list-group-item list-group-item-action ${
              index === activeIndex ? 'active' : ''
            }`}
            style={{ cursor: 'pointer' }}
            // 클릭이 끝나기 전에 입력창 blur로 목록이 닫히지 않게 한다.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(place)}
          >
            <span className='d-block fw-medium'>{place.name}</span>
            <span className='d-block small opacity-75'>
              {describePlace(place)}
            </span>
          </li>
        ))}
      </ul>

      <p
        role='status'
        className='place-popup place-status bg-body border rounded shadow-sm small text-body-secondary px-3 py-2 mb-0'
      >
        {status}
      </p>
    </div>
  );
}
