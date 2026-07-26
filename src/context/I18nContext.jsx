import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const LANGS = ['ro', 'en', 'de', 'hu', 'it', 'fr'];
const LANG_LABELS = { ro: 'Română', en: 'English', de: 'Deutsch', hu: 'Magyar', it: 'Italiano', fr: 'Français' };

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('luoro_lang') || 'ro'
  );

  const setLang = useCallback((code) => {
    if (!LANGS.includes(code)) return;
    setLangState(code);
    if (window.setLang) window.setLang(code);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.lang) setLangState(e.detail.lang);
    };
    window.addEventListener('luoro:langchange', handler);
    return () => window.removeEventListener('luoro:langchange', handler);
  }, []);

  const t = useCallback((key, fallback = '') => {
    if (window.t) {
      const val = window.t(key);
      return val === key ? (fallback || key) : val;
    }
    return fallback || key;
  }, [lang]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t, langs: LANGS, langLabels: LANG_LABELS }}>
      {children}
    </I18nContext.Provider>
  );
}

export const useI18n = () => useContext(I18nContext);
