import { createContext, useContext } from 'react';

export const METRIC = 'metric';
export const IMPERIAL = 'imperial';

/**
 * 온도·풍속 단위 설정을 앱 전체에 나눠 주는 context.
 * 값은 MetricsProvider(components/MetricsProvider.jsx)가 채운다.
 * 컴포넌트와 컴포넌트가 아닌 것을 한 파일에서 내보내면 Vite의 Fast Refresh가 동작하지 않아서 파일을 나눴다.
 */
export const MetricsContext = createContext();

/** @returns {{ metrics: { units: string, temperature: string, wind: string }, toggleMetric: () => void }} */
export const useMetrics = () => useContext(MetricsContext);
