import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useDevelopers } from '@/hooks/useDevelopers';

const CITIES = ['All', 'București', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Brașov', 'Constanța'];

export default function Developers() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');

  const { data } = useDevelopers();
  const all = useMemo(() => data?.data ?? [], [data]);

  const developers = useMemo(() => {
    let result = all;
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(d => (d.name || '').toLowerCase().includes(q) || (d.city || '').toLowerCase().includes(q));
    }
    if (city !== 'All') {
      result = result.filter(d => (d.city || '') === city);
    }
    return result;
  }, [all, query, city]);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">Developers</span>
        </nav>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Real Estate Developers</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Discover trusted property developers building new residential and commercial projects across Romania</p>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-4">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>search</span>
          </span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search developers by name or city…"
            className="w-full h-10 pl-10 pr-4 border border-gray-200 dark:border-[#3a3a3a] rounded-lg bg-white dark:bg-[#1a1a1a] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]"
          />
        </div>

        {/* City pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CITIES.map(c => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                city === c
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 dark:border-[#374151] text-gray-500 dark:text-[#9ca3af] hover:border-primary hover:text-primary'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {developers.map(d => (
            <Link
              key={d.id}
              to={`/developer/${d.id}`}
              className="group bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5 hover:border-primary/50 transition-all"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl border border-gray-100 dark:border-[#333] bg-gray-50 dark:bg-black flex items-center justify-center overflow-hidden shrink-0">
                  {d.logo ? <img src={d.logo} alt={d.name} className="w-full h-full object-contain p-1" /> : <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 28 }}>corporate_fare</span>}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-primary transition truncate">{d.name}</h3>
                  {d.city && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-0.5 mt-0.5">
                      <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>{d.city}
                    </p>
                  )}
                  {d.founded && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Est. {d.founded}</p>}
                </div>
              </div>

              <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3">
                {d.complexCount != null && <span><strong className="text-gray-900 dark:text-white">{d.complexCount}</strong> complexes</span>}
                {d.unitsTotal != null && <span><strong className="text-gray-900 dark:text-white">{d.unitsTotal}</strong> units</span>}
                {d.yearsActive && <span><strong className="text-gray-900 dark:text-white">{d.yearsActive}</strong> yrs</span>}
              </div>

              {d.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{d.description}</p>
              )}

              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-[#1a1a1a] flex items-center justify-between">
                <span className="text-xs text-primary font-semibold group-hover:underline">View projects →</span>
                {d.verified && (
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                    <span className="material-symbols-outlined" style={{ fontSize: 10 }}>verified</span> Verified
                  </span>
                )}
              </div>
            </Link>
          ))}
          {!developers.length && (
            <div className="col-span-3 py-20 text-center">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 48 }}>search_off</span>
              <p className="text-gray-500 dark:text-gray-400 mt-3">No developers found.</p>
              <button onClick={() => { setQuery(''); setCity('All'); }} className="mt-3 text-sm text-primary hover:underline">Reset filters</button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
