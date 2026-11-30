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
    document.documentElement.classList.toggle('dark', darkTheme);
    try {
      localStorage.setItem(MODE_KEY, darkTheme ? 'dark' : 'light');
    } catch {
      // 저장에 실패해도 이번 방문 동안은 바뀐 테마를 쓴다.
    }
  }, [darkTheme]);

  return (
    <header className='mb-4 flex w-full items-center justify-between rounded-lg bg-white p-2 shadow-md dark:bg-gray-800'>
      <h1 className='flex items-center p-2 text-lg font-bold'>
        {APP_NAME}
        <a
          href={REPO_URL}
          target='_blank'
          rel='noreferrer'
          className='ml-3 text-2xl'
          aria-label='GitHub 저장소 (새 창)'
        >
          <FaGithub />
        </a>
      </h1>
      <div className='flex text-3xl'>
        <button
          type='button'
          onClick={toggleMetric}
          aria-label={isMetric ? '화씨(°F)로 보기' : '섭씨(°C)로 보기'}
          title={isMetric ? '화씨(°F)로 보기' : '섭씨(°C)로 보기'}
        >
          {isMetric ? <RiFahrenheitFill /> : <RiCelsiusFill />}
        </button>
        <button
          type='button'
          onClick={() => setDarkTheme((dark) => !dark)}
          className='ml-2 mr-3'
          aria-label={darkTheme ? '밝은 화면으로 보기' : '어두운 화면으로 보기'}
          title={darkTheme ? '밝은 화면으로 보기' : '어두운 화면으로 보기'}
        >
          {darkTheme ? <MdLightMode /> : <MdDarkMode />}
        </button>
      </div>
    </header>
  );
}
