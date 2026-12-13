import { useState } from 'react';
import { searchCountries } from '../utils/countries';
import { Combobox } from './Combobox';

/**
 * 나라 자동완성 입력. 앱 안의 나라 목록(utils/countries.js)에서 찾으므로 API를 부르지 않는다.
 * 입력이 비어 있으면 자주 가는 나라를 먼저 보여준다.
 * 사용자가 목록에서 나라를 고르면 onSelect(country), 다시 입력을 고치면 onSelect(null)을 부른다.
 *
 * comboboxProps: inputId, inputRef, className, required처럼 Combobox에 그대로 넘길 속성
 */
export function CountrySearch({ selectedCountry, onSelect, ...comboboxProps }) {
  const [text, setText] = useState(() => selectedCountry?.name ?? '');
  const options = selectedCountry ? [] : searchCountries(text);

  const handleTextChange = (value) => {
    setText(value);
    if (selectedCountry) onSelect(null);
  };

  const choose = (country) => {
    onSelect(country);
    setText(country.name);
  };

  return (
    <Combobox
      {...comboboxProps}
      text={text}
      onTextChange={handleTextChange}
      options={options}
      getKey={(country) => country.code}
      renderOption={(country) => (
        <span className='d-flex justify-content-between gap-2'>
          <span className='fw-medium'>{country.name}</span>
          <span className='small opacity-75'>{country.englishName}</span>
        </span>
      )}
      onChoose={choose}
      status={
        selectedCountry
          ? null
          : '찾는 나라가 없어요. 영문 이름이나 다른 이름으로 검색해 보세요.'
      }
      placeholder='예: 일본, Japan, JP'
    />
  );
}
