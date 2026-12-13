import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { Layout } from './components/Layout';
import { MetricsProvider } from './components/MetricsProvider';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { WeatherPage } from './pages/WeatherPage';
import { initAnalytics } from './utils/analytics';

// v7에서 기본값이 될 동작을 미리 켠다. 켜지 않으면 개발 중 콘솔에 경고가 뜬다.
const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true };

function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <MetricsProvider>
      <BrowserRouter future={ROUTER_FUTURE}>
        <Routes>
          {/* Layout(헤더·푸터) 안의 <Outlet /> 자리에 아래 페이지 중 하나가 들어간다. */}
          <Route path='/' element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path='weather' element={<WeatherPage />} />
            <Route path='about' element={<AboutPage />} />
            <Route path='*' element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MetricsProvider>
  );
}

export default App;
