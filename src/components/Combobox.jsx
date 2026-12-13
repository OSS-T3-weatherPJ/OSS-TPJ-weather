import { useId, useState } from 'react';

/**
 * 글자를 입력하면 아래에 고를 목록이 열리는 입력창. 나라 칸과 지역 칸이 함께 쓴다.
 * 무엇을 보여줄지(options, status)는 감싸는 컴포넌트가 정하고, 여기서는 목록 열기·키보드 이동·고르기만 맡는다.
 * 목록은 클릭, 입력, ↓ 키로 연다. 폼 검사 후 focus만 옮겨 왔을 때 목록이 안내 문구를 가리지 않게 focus로는 열지 않는다.
 *
 * text, onTextChange: 입력창 글자
 * options: 지금 보여줄 항목, getKey(option): 항목의 key, renderOption(option): 항목 하나의 내용
 * onChoose(option): 클릭이나 Enter로 항목을 골랐을 때
 * status: 항목이 없을 때 대신 보여줄 안내(검색 중, 결과 없음). null이면 아무것도 열지 않는다.
 * inputRef: 폼이 입력창에 focus할 수 있게 연결하는 ref (함수 컴포넌트는 ref를 props로 받을 수 없어 이름을 바꿨다)
 * className: form-control에 더할 클래스 (예: 검증 실패 시 'is-invalid')
 * inputProps: placeholder, required, aria-invalid처럼 입력창에 그대로 붙일 속성
 */
export function Combobox({
  inputId,
  inputRef,
  text,
  onTextChange,
  options,
  getKey,
  renderOption,
  onChoose,
  status = null,
  className = '',
  ...inputProps
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listId = useId();

  const showOptions = isOpen && options.length > 0;
  const shownStatus = isOpen && !showOptions ? status : null;
  // 검색 결과가 늦게 와서 목록이 짧아지면 가리키던 항목이 없어질 수 있다.
  const current = activeIndex < options.length ? activeIndex : -1;

  const choose = (option) => {
    onChoose(option);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleChange = (e) => {
    onTextChange(e.target.value);
    setIsOpen(true);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (e.key === 'ArrowDown' && !isOpen) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }
    if (!showOptions) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((current + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(current <= 0 ? options.length - 1 : current - 1);
    } else if (e.key === 'Enter') {
      // 목록이 열려 있으면 Enter는 폼 제출 대신 항목 선택으로 쓴다.
      e.preventDefault();
      choose(options[Math.max(current, 0)]);
    }
  };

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
          showOptions && current >= 0 ? `${listId}-${current}` : undefined
        }
        autoComplete='off'
        className={`form-control ${className}`}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
      />

      <ul
        id={listId}
        role='listbox'
        hidden={!showOptions}
        className='place-popup place-options list-group shadow'
      >
        {options.map((option, index) => (
          <li
            key={getKey(option)}
            id={`${listId}-${index}`}
            role='option'
            aria-selected={index === current}
            className={`list-group-item list-group-item-action ${
              index === current ? 'active' : ''
            }`}
            style={{ cursor: 'pointer' }}
            // 클릭이 끝나기 전에 입력창 blur로 목록이 닫히지 않게 한다.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => choose(option)}
          >
            {renderOption(option)}
          </li>
        ))}
      </ul>

      <p
        role='status'
        className='place-popup place-status bg-body border rounded shadow-sm small text-body-secondary px-3 py-2 mb-0'
      >
        {shownStatus}
      </p>
    </div>
  );
}
