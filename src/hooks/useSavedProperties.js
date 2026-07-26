import { useState, useCallback } from 'react';

const STORAGE_KEY = 'luoro_saved';

function loadSaved() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function persistSaved(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

export function useSavedProperties() {
  const [saved, setSaved] = useState(loadSaved);

  const toggle = useCallback((id) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      persistSaved(next);
      return next;
    });
  }, []);

  const isSaved = useCallback((id) => saved.has(id), [saved]);

  return { saved, toggle, isSaved };
}
