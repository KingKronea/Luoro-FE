import { useState, useEffect } from 'react';
import * as api from '../api/index.js';

export function useSaved(isAuthenticated) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!isAuthenticated) { setData([]); return; }
    let cancelled = false;
    setLoading(true);
    api.getSaved()
      .then(res  => { if (!cancelled) { setData(res?.data ?? res ?? []); setLoading(false); } })
      .catch(err => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [isAuthenticated]);

  return { data, loading, error };
}
