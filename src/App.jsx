import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './App.css';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { TripWeather } from './components/TripWeather';
import { MetricsProvider } from './hooks/useMetrics';
import { initAnalytics } from './utils/analytics';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <MetricsProvider>
        <Header />
        <main>
          <TripWeather />
        </main>
        <Footer />
      </MetricsProvider>
    </QueryClientProvider>
  );
}

export default App;
