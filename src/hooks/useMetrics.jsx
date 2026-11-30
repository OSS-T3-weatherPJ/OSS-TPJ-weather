import { createContext, useContext, useState } from 'react';

const MetricsContext = createContext();

export const METRIC = 'metric';
const IMPERIAL = 'imperial';
const STORAGE_KEY = 'metric';

const metric = {
  units: METRIC,
  temperature: 'C',
  wind: 'm/s',
};

const imperial = {
  units: IMPERIAL,
  temperature: 'F',
  wind: 'mph',
};

function readStoredMetrics() {
  try {
    return localStorage.getItem(STORAGE_KEY) === IMPERIAL ? imperial : metric;
  } catch {
    return metric;
  }
}

export function MetricsProvider({ children }) {
  const [metrics, setMetrics] = useState(readStoredMetrics);

  const toggleMetric = () => {
    setMetrics((current) => {
      const next = current.units === METRIC ? imperial : metric;
      try {
        localStorage.setItem(STORAGE_KEY, next.units);
      } catch {
        // 저장에 실패해도 이번 방문 동안은 바뀐 단위를 쓴다.
      }
      return next;
    });
  };

  return (
    <MetricsContext.Provider value={{ metrics, toggleMetric }}>
      {children}
    </MetricsContext.Provider>
  );
}

export const useMetrics = () => useContext(MetricsContext);
