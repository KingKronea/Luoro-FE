import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useI18n } from '@/context/I18nContext';
import { useAuth } from '@/context/AuthContext';

function CurrencyDropdown({ currency, setCurrency, currencies }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 bg-gray-100 dark:bg-surface-dark px-2 py-1 rounded border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-300 hover:border-primary transition select-none"
      >
        {currency}
        <span className={`material-symbols-outlined transition-transform duration-150 ${open ? 'rotate-180' : ''}`} style={{ fontSize: 16 }}>
          expand_more
        </span>
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-24 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-lg shadow-xl overflow-hidden flex flex-col py-1 z-50">
          {currencies.map((code) => (
            <button
              key={code}
              onClick={() => { setCurrency(code); setOpen(false); }}
              className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left text-xs font-medium dark:text-gray-300 flex items-center justify-between"
            >
              <span className={currency === code ? 'text-primary font-bold' : 'text-gray-700 dark:text-gray-300'}>{code}</span>
              {currency === code && <span className="material-symbols-outlined text-primary" style={{ fontSize: 14 }}>check</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, logout, t }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-gray-100 dark:bg-surface-dark px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-primary transition"
      >
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>account_circle</span>
        <span className="hidden sm:block max-w-[120px] truncate">{user.name || user.email}</span>
        <span className={`material-symbols-outlined transition-transform duration-150 ${open ? 'rotate-180' : ''}`} style={{ fontSize: 16 }}>expand_more</span>
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden flex flex-col py-1 z-50">
          <Link to="/account" onClick={() => setOpen(false)} className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>dashboard</span>
            {t('nav.dashboard', 'My Account')}
          </Link>
          <Link to="/account/saved" onClick={() => setOpen(false)} className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>favorite</span>
            {t('nav.saved', 'Saved')}
          </Link>
          <hr className="border-gray-100 dark:border-gray-800 my-1" />
          <button onClick={handleLogout} className="px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-red-500 flex items-center gap-2 w-full text-left">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>logout</span>
            {t('nav.logout', 'Sign Out')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ searchBar }) {
  const { isDark, toggle: toggleTheme } = useTheme();
  const { currency, setCurrency, currencies } = useCurrency();
  const { t } = useI18n();
  const { user, logout, isLoading } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="fixed w-full z-[100] top-0 bg-white dark:bg-black border-b border-gray-200 dark:border-gray-800 h-16 shrink-0 transition-colors duration-300 shadow-md">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between h-full items-center gap-4">

          {/* Left: logo + nav links */}
          <div className="flex items-center gap-8 shrink-0">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                Luoro<span className="text-primary">.ro</span>
              </span>
            </Link>
            <div className="hidden xl:flex items-center space-x-6">
              <Link to="/search?mode=sale" className="text-gray-700 dark:text-gray-300 hover:text-primary font-medium transition h-16 flex items-center px-1">
                {t('nav.buy', 'Buy')}
              </Link>
              <Link to="/search?mode=rent" className="text-gray-700 dark:text-gray-300 hover:text-primary font-medium transition h-16 flex items-center px-1">
                {t('nav.rent', 'Rent')}
              </Link>
              <Link to="/agencies" className="text-gray-700 dark:text-gray-300 hover:text-primary font-medium transition h-16 flex items-center px-1">
                {t('nav.agencies', 'Agencies')}
              </Link>
              <Link to="/developers" className="text-gray-700 dark:text-gray-300 hover:text-primary font-medium transition h-16 flex items-center px-1">
                Developers
              </Link>
            </div>
          </div>

          {/* Center: optional search bar slot */}
          {searchBar && (
            <div className="hidden md:flex flex-1 max-w-xl">
              {searchBar}
            </div>
          )}

          {/* Right */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/list-property.html"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary"
            >
              <span className="material-symbols-outlined">add_circle</span>
              <span>{t('nav.listProperty', 'List Property')}</span>
            </a>

            <CurrencyDropdown currency={currency} setCurrency={setCurrency} currencies={currencies} />

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition"
              aria-label="Toggle theme"
            >
              <span className="material-symbols-outlined dark:hidden">dark_mode</span>
              <span className="material-symbols-outlined hidden dark:block">light_mode</span>
            </button>

            {!isLoading && (
              user
                ? <UserMenu user={user} logout={logout} t={t} />
                : (
                  <Link
                    to="/login"
                    className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded font-medium text-sm transition shadow-lg shadow-primary/30 flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">login</span>
                    <span>{t('nav.signIn', 'Sign In')}</span>
                  </Link>
                )
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
