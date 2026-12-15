import { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useToast } from './useToast.jsx';

export function useApi(apiFn, deps = [], options = {}) {
  const { immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const { showToast } = useToast();

  const execute = async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn(...args);
      setData(result);
      return result;
    } catch (err) {
      const msg = err.message || 'Request failed';
      setError(msg);
      showToast(`⚠️ ${msg}`, 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate) execute();
  }, deps);

  return { data, loading, error, refetch: execute };
}
