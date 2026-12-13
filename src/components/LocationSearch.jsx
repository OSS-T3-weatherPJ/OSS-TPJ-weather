import { useState } from 'react';
import { usePlaceSearch } from '../hooks/usePlaceSearch';
import { regionOf } from '../services/geocoding';
import { Combobox } from './Combobox';

// 나라는 나라 칸에 따로 있으므로 '경주시, 경상북도'처럼 지역까지만 쓴다.
const formatPlace = (place) =>
  [place.name, regionOf(place)].filter(Boolean).join(', ');

function placeholderFor(countryCode) {
  if (!countryCode) return '나라를 먼저 골라 주세요';
  if (countryCode === 'KR') return '예: 경주, 제주시, 강릉';
  return '도시 이름 (한글이나 영문)';
}

/**
 * 지역 자동완성 입력. 고른 나라(countryCode) 안에서만 찾고, 나라가 없으면 입력할 수 없다.
 * 사용자가 목록에서 장소를 고르면 onSelect(place), 다시 입력을 고치면 onSelect(null)을 부른다.
 * 나라가 바뀌면 TripForm이 key를 바꿔 새로 만들기 때문에 입력 글자와 목록도 함께 비워진다.
 *
 * comboboxProps: inputId, inputRef, className, required처럼 Combobox에 그대로 넘길 속성
 */
export function LocationSearch({
  countryCode,
  selectedPlace,
  onSelect,
  ...comboboxProps
}) {
  // 처음부터 장소가 정해져 있으면(결과 페이지) 그 장소 이름으로 입력창을 채운다.
  const [text, setText] = useState(() =>
    selectedPlace ? formatPlace(selectedPlace) : '',
  );

  // 장소를 고른 뒤에는 입력창 글자('경주시, 경상북도')로 다시 검색하지 않는다.
  const { places, loading, error, enabled } = usePlaceSearch(
    selectedPlace ? '' : text,
    countryCode,
  );
  const searching = enabled && !selectedPlace;

  let status = null;
  if (searching && places.length === 0) {
    if (loading) status = '검색 중…';
    else if (error) status = '검색에 실패했어요. 잠시 후 다시 시도해 주세요.';
    else if (countryCode === 'KR')
      status = '검색 결과가 없어요. 다른 이름으로 검색해 보세요.';
    // 해외 지명은 한글 이름이 등록되지 않은 곳이 있다. 예: 교토는 없고 Kyoto는 있다.
    else status = '검색 결과가 없어요. 영문 이름으로도 검색해 보세요.';
  }

  const handleTextChange = (value) => {
    setText(value);
    if (selectedPlace) onSelect(null);
  };

  const choose = (place) => {
    onSelect(place);
    setText(formatPlace(place));
  };

  return (
    <Combobox
      {...comboboxProps}
      text={text}
      onTextChange={handleTextChange}
      options={searching ? places : []}
      getKey={(place) => place.id}
      renderOption={(place) => (
        <>
          <span className='d-block fw-medium'>{place.name}</span>
          {regionOf(place) && (
            <span className='d-block small opacity-75'>{regionOf(place)}</span>
          )}
        </>
      )}
      onChoose={choose}
      status={status}
      placeholder={placeholderFor(countryCode)}
      disabled={!countryCode}
    />
  );
}
