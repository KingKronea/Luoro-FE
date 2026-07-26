import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CURRENCIES = ['EUR', 'RON', 'USD', 'GBP'];

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(
    () => localStorage.getItem('luoro_currency') || 'EUR'
  );

  const setCurrency = useCallback((code) => {
    if (!CURRENCIES.includes(code)) return;
    setCurrencyState(code);
    if (window.CURRENCY) {
      window.CURRENCY.set(code);
    } else {
      localStorage.setItem('luoro_currency', code);
    }
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.currency) setCurrencyState(e.detail.currency);
    };
    window.addEventListener('luoro:currencychange', handler);
    return () => window.removeEventListener('luoro:currencychange', handler);
  }, []);

  const format = useCallback((eurAmount, suffix = '') => {
    if (window.CURRENCY) {
      return window.CURRENCY.format(eurAmount) + (suffix ? suffix : '');
    }
    return `€${eurAmount?.toLocaleString('ro-RO') ?? 0}${suffix}`;
  }, [currency]);

  const symbol = useCallback(() => {
    if (window.CURRENCY) return window.CURRENCY.symbol();
    return currency === 'RON' ? 'lei' : currency === 'USD' ? '$' : currency === 'GBP' ? '£' : '€';
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format, symbol, currencies: CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
