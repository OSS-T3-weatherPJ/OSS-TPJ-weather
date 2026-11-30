import ReactGA from 'react-ga4';

const analyticsID = import.meta.env.VITE_GOOGLE_ANALYTICS_ID;

/** VITE_GOOGLE_ANALYTICS_ID가 있을 때만 Google Analytics를 켠다. */
export function initAnalytics() {
  if (!analyticsID || ReactGA.isInitialized) return;
  ReactGA.initialize(analyticsID);
  ReactGA.send({ hitType: 'pageview', page: window.location.pathname });
}

export function trackEvent(event) {
  if (ReactGA.isInitialized) ReactGA.event(event);
}
