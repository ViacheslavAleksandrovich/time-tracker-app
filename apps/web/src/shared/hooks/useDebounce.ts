import { useEffect, useState } from 'react';

const DEFAULT_DEBOUNCE_DELAY_MS = 400;

export function useDebounce<T>(value: T, delay = DEFAULT_DEBOUNCE_DELAY_MS): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
