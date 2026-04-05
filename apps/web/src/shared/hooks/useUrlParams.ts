import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export const encodeNumber = (v: number | null): string | null => (v !== null ? String(v) : null);
export const decodeNumber = (raw: string | null): number | null => {
  const n = Number(raw);
  return raw && Number.isFinite(n) ? n : null;
};

export interface UseUrlParamsResult {
  rawParams: string;
  get(key: string): string | null;
  set(updater: (params: URLSearchParams) => void): void;
}

export function useUrlParams(): UseUrlParamsResult {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawParams = searchParams.toString();

  const get = useMemo(() => {
    const p = new URLSearchParams(rawParams);
    return (key: string) => p.get(key);
  }, [rawParams]);

  const set = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          updater(next);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  return { rawParams, get, set };
}
