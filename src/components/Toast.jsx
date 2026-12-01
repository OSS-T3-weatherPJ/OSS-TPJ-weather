import { useEffect, useState } from 'react';

export function Toast({ message, type, duration }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      if (duration) {
        const timer = setTimeout(() => {
          setIsVisible(false);
        }, duration);

        return () => {
          clearTimeout(timer);
        };
      }
    }
  }, [message, duration]);

  if (!isVisible) return null;

  // Bootstrap의 alert. 닫기는 Bootstrap JS 대신 React state로 처리한다.
  return (
    <div
      role='alert'
      className={`alert ${alertStyles[type] ?? 'alert-info'} alert-dismissible shadow-sm mb-0`}
    >
      {message}
      <button
        type='button'
        onClick={() => setIsVisible(false)}
        className='btn-close'
        aria-label='알림 닫기'
      />
    </div>
  );
}

const alertStyles = {
  success: 'alert-success',
  error: 'alert-danger',
  info: 'alert-info',
  warning: 'alert-warning',
};
