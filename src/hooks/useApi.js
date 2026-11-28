import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../api/client';
export function errorMessage(e) {
  if (e instanceof ApiError) return e.message;
  return 'Something went wrong. Please try again.';
}
/** Loads data when the component mounts / deps change; `reload()` fetches again. */
export function useApi(fetcher, deps = [], enabled = true) {
  const [data, setData] = useState(undefined);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const runId = useRef(0);
  const load = useCallback(async () => {
    const id = ++runId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      if (id === runId.current) setData(result);
    } catch (e) {
      if (id === runId.current) setError(errorMessage(e));
    } finally {
      if (id === runId.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (enabled) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);
  return { data, loading, error, reload: load };
}
