import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';

// Custom hook: loads data, tracks loading/error, and can auto-refresh (near real-time updates).
export default function useFetch(path, { pollMs = 0 } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const first = useRef(true);

  const load = useCallback(async () => {
    try {
      const result = await api(path);
      setData(result);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (first.current) first.current = false; else setLoading(true);
    load();
    if (!pollMs) return;
    const id = setInterval(load, pollMs);
    return () => clearInterval(id);
  }, [load, pollMs]);

  return { data, setData, loading, error, refetch: load };
}
