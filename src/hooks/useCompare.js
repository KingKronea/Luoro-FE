import { useState, useCallback } from 'react';

const MAX = 4;

export function useCompare() {
  const [compared, setCompared] = useState([]);

  const toggle = useCallback((property) => {
    setCompared((prev) => {
      if (prev.find((p) => p.id === property.id)) {
        return prev.filter((p) => p.id !== property.id);
      }
      if (prev.length >= MAX) return prev;
      return [...prev, property];
    });
  }, []);

  const isCompared = useCallback((id) => compared.some((p) => p.id === id), [compared]);
  const clear = useCallback(() => setCompared([]), []);

  return { compared, toggle, isCompared, clear, isFull: compared.length >= MAX };
}
