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
      <Header />
      <main>
        <TripWeather />
      </main>
      <Footer />
    </MetricsProvider>
  );
}

export default App;
