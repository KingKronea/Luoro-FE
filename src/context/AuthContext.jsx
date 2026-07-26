import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api/index.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]           = useState(null);
  const [token, setToken]         = useState(() => localStorage.getItem('luoro_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('luoro_token');
    if (!stored) { setIsLoading(false); return; }
    api.getMe()
      .then(me => { setUser(me); setToken(stored); })
      .catch(() => { localStorage.removeItem('luoro_token'); setToken(null); })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password);
    const { token: t, user: u } = res;
    localStorage.setItem('luoro_token', t);
    setToken(t);
    setUser(u);
    return res;
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setToken(null);
    setUser(null);
  }, []);

  const register = useCallback((data) => api.register(data), []);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
