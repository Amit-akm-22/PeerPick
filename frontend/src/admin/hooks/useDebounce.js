import { useEffect, useRef, useState } from 'react';

/**
 * Debounce a value by a given delay.
 * Useful for search inputs — avoids API call on every keystroke.
 *
 * @param {*} value - The value to debounce
 * @param {number} delay - Delay in ms (default 400)
 */
export const useDebounce = (value, delay = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timerRef.current);
  }, [value, delay]);

  return debouncedValue;
};
