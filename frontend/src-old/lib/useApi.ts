import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

interface ApiResult<T> {
  endpoint: string;
  data?: T;
  error?: Error;
}

/**
 * Loads `endpoint` with a GET request and reloads when it changes.
 * `loading` is true until the response for the current endpoint arrives,
 * so a page never shows data that belongs to the previous endpoint.
 */
export function useApi<T>(endpoint: string) {
  const [result, setResult] = useState<ApiResult<T>>();

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<T>(endpoint, { signal: controller.signal })
      .then((data) => setResult({ endpoint, data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ endpoint, error: error instanceof Error ? error : new Error(String(error)) });
      });
    return () => controller.abort();
  }, [endpoint]);

  const current = result?.endpoint === endpoint ? result : undefined;
  return { data: current?.data, error: current?.error, loading: current === undefined };
}
