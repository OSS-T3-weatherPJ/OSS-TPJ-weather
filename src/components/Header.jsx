import { useEffect, useState } from 'react';
import { MdDarkMode, MdLightMode } from 'react-icons/md';
import { RiFahrenheitFill, RiCelsiusFill } from 'react-icons/ri';
import { FaGithub } from 'react-icons/fa';
import { APP_NAME, REPO_URL } from '../constants';
import { METRIC, useMetrics } from '../hooks/useMetrics';

const MODE_KEY = 'mode';

function readStoredDarkTheme() {
  try {
    return localStorage.getItem(MODE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export function Header() {
  const [darkTheme, setDarkTheme] = useState(readStoredDarkTheme);
  const { metrics, toggleMetric } = useMetrics();
  const isMetric = metrics.units === METRIC;

  useEffect(() => {
    // Bootstrap 5.3은 <html data-bs-theme="dark">이면 모든 컴포넌트를 어두운 색으로 바꾼다.
    const theme = darkTheme ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', theme);
    try {
      localStorage.setItem(MODE_KEY, theme);
    } catch {
      // 저장에 실패해도 이번 방문 동안은 바뀐 테마를 쓴다.
    }
  }, [darkTheme]);

  return (
    <header className='navbar bg-body rounded-3 shadow-sm px-3 mb-4'>
      <h1 className='navbar-brand fs-5 fw-bold d-flex align-items-center gap-2 mb-0'>
        {APP_NAME}
        <a
          href={REPO_URL}
          target='_blank'
          rel='noreferrer'
          className='link-body-emphasis fs-4 d-flex'
          aria-label='GitHub 저장소 (새 창)'
        >
          <FaGithub />
        </a>
      </h1>
      <div className='d-flex gap-1'>
        <button
          type='button'
          onClick={toggleMetric}
          className='btn btn-link link-body-emphasis fs-3 p-1 d-flex'
          aria-label={isMetric ? '화씨(°F)로 보기' : '섭씨(°C)로 보기'}
          title={isMetric ? '화씨(°F)로 보기' : '섭씨(°C)로 보기'}
        >
          {isMetric ? <RiFahrenheitFill /> : <RiCelsiusFill />}
        </button>
        <button
          type='button'
          onClick={() => setDarkTheme((dark) => !dark)}
          className='btn btn-link link-body-emphasis fs-3 p-1 d-flex'
          aria-label={darkTheme ? '밝은 화면으로 보기' : '어두운 화면으로 보기'}
          title={darkTheme ? '밝은 화면으로 보기' : '어두운 화면으로 보기'}
        >
          {darkTheme ? <MdLightMode /> : <MdDarkMode />}
        </button>
      </div>
    </header>
  );
}
