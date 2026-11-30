import { useId, useState } from 'react';
import { usePlaceSearch } from '../hooks/usePlaceSearch';
import { describePlace } from '../services/geocoding';
import { INPUT_CLASS } from './styles';

const formatPlace = (place) =>
  [place.name, describePlace(place)].filter(Boolean).join(', ');

/**
 * 여행지 자동완성 입력.
 * 사용자가 목록에서 장소를 고르면 onSelect(place), 다시 입력을 고치면 onSelect(null)을 부른다.
 *
 * inputRef: 폼이 입력창에 focus할 수 있게 연결하는 ref (함수 컴포넌트는 ref를 props로 받을 수 없어 이름을 바꿨다)
 * inputProps: required, aria-invalid처럼 입력창에 그대로 붙일 속성
 */
export function LocationSearch({
  inputId,
  inputRef,
  selectedPlace,
  onSelect,
  ...inputProps
}) {
  const [text, setText] = useState('');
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
    <div className='relative'>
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
        className={INPUT_CLASS}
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
        className='absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded border border-gray-200 bg-white text-left shadow-lg dark:border-gray-600 dark:bg-gray-700'
      >
        {places.map((place, index) => (
          <li
            key={place.id}
            id={`${listId}-${index}`}
            role='option'
            aria-selected={index === activeIndex}
            className={`cursor-pointer px-3 py-2 ${
              index === activeIndex
                ? 'bg-blue-100 dark:bg-gray-600'
                : 'hover:bg-gray-100 dark:hover:bg-gray-600'
            }`}
            // 클릭이 끝나기 전에 입력창 blur로 목록이 닫히지 않게 한다.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(place)}
          >
            <span className='block font-medium'>{place.name}</span>
            <span className='block text-sm text-gray-500 dark:text-gray-300'>
              {describePlace(place)}
            </span>
          </li>
        ))}
      </ul>

      <p
        role='status'
        className='absolute z-10 mt-1 w-full rounded border border-gray-200 bg-white px-3 py-2 text-left text-sm text-gray-600 shadow-lg empty:hidden dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200'
      >
        {status}
      </p>
    </div>
  );
}
