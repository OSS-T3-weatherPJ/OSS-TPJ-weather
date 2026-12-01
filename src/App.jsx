import { useEffect } from 'react';
import './App.css';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { TripWeather } from './components/TripWeather';
import { MetricsProvider } from './hooks/useMetrics';
import { initAnalytics } from './utils/analytics';

function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <MetricsProvider>
      <div className='container app-container py-4'>
        <Header />
        <main>
          <TripWeather />
        </main>
        <Footer />
      </div>
    </MetricsProvider>
  );
}

export default App;
