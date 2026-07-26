import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useAgencies } from '@/hooks/useAgencies';

const SPECIALTIES = ['All', 'Residential', 'Commercial', 'Luxury', 'Rentals', 'Land', 'Industrial'];
const SORT_OPTIONS = [
  { value: 'name', label: 'Name A–Z' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'listings', label: 'Most Listings' },
];

const STATS = [
  { value: '320+', label: 'Agencies', icon: 'business' },
  { value: '2,400+', label: 'Agents', icon: 'people' },
  { value: '12,400+', label: 'Active Listings', icon: 'apartment' },
];

function AgencyCard({ a }) {
  return (
    <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5 hover:border-primary/50 transition-all flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-black flex items-center justify-center shrink-0 overflow-hidden">
          {a.logo
            ? <img src={a.logo} alt={a.name} className="w-full h-full object-contain p-1" />
            : <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 28 }}>business</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">{a.name}</h3>
            {a.verified && <span className="material-symbols-outlined text-emerald-500 shrink-0" style={{ fontSize: 14 }}>verified</span>}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{a.city || a.location}</p>
          {/* Star rating */}
          <div className="flex items-center gap-1 mt-1">
            {[1,2,3,4,5].map(s => (
              <span key={s} className="material-symbols-outlined text-amber-400" style={{ fontSize: 12, fontVariationSettings: "'FILL' 1" }}>star</span>
            ))}
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">4.5</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 text-xs text-gray-500 dark:text-gray-400">
        {a.listingCount != null && <span><strong className="text-gray-900 dark:text-white">{a.listingCount}</strong> listings</span>}
        {a.agentCount != null && <span><strong className="text-gray-900 dark:text-white">{a.agentCount}</strong> agents</span>}
        {a.yearsActive && <span><strong className="text-gray-900 dark:text-white">{a.yearsActive}</strong> yrs</span>}
      </div>

      <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined" style={{ fontSize: 13 }}>phone</span>
          <span>{a.phone || '0722 xxx xxx'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined" style={{ fontSize: 13 }}>mail</span>
          <span>{a.email || `contact@${(a.name || 'agency').toLowerCase().replace(/\s+/g, '')}.ro`}</span>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <Link
          to={`/agency/${a.id}`}
          className="flex-1 text-center py-1.5 text-xs font-bold bg-primary hover:bg-primary-dark text-white rounded-lg transition"
        >
          View Profile
        </Link>
        <Link
          to={`/search?agency=${a.id}`}
          className="flex-1 text-center py-1.5 text-xs font-semibold border border-primary text-primary rounded-lg hover:bg-primary/5 transition"
        >
          {a.listingCount || 0} listings
        </Link>
      </div>
    </div>
  );
}

export default function Agencies() {
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [sort, setSort] = useState('name');

  const { data } = useAgencies();
  const agencies = useMemo(() => {
    let list = data?.data ?? [];
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(a => (a.name || '').toLowerCase().includes(q) || (a.city || '').toLowerCase().includes(q));
    }
    if (sort === 'listings') list = [...list].sort((a, b) => (b.listingCount || 0) - (a.listingCount || 0));
    else if (sort === 'name') list = [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    return list;
  }, [data, query, specialty, sort]);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">Agencies</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Real Estate Agencies</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Find verified agencies across Romania</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {STATS.map(({ value, label, icon }) => (
            <div key={label} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
              <span className="material-symbols-outlined text-primary block mb-1" style={{ fontSize: 22 }}>{icon}</span>
              <div className="text-xl font-extrabold text-gray-900 dark:text-white">{value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>search</span>
            </span>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search agencies by name or city…"
              className="w-full h-10 pl-10 pr-4 border border-gray-200 dark:border-[#3a3a3a] rounded-lg bg-white dark:bg-[#1a1a1a] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]"
            />
          </div>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="h-10 px-3 border border-gray-200 dark:border-[#3a3a3a] rounded-lg bg-white dark:bg-[#1a1a1a] text-sm text-gray-700 dark:text-gray-300 focus:outline-none"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Specialty pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {SPECIALTIES.map(s => (
            <button
              key={s}
              onClick={() => setSpecialty(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                specialty === s
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 dark:border-[#374151] text-gray-500 dark:text-[#9ca3af] hover:border-primary hover:text-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {agencies.map(a => <AgencyCard key={a.id} a={a} />)}
          {!agencies.length && (
            <p className="text-gray-500 dark:text-gray-400 col-span-3 py-16 text-center">No agencies found</p>
          )}
        </div>

        {/* CTA */}
        <div className="mt-12 bg-primary/5 dark:bg-[#111] border border-primary/20 dark:border-[#222] rounded-xl p-6 text-center">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Are you a real estate agency?</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Join Luoro and reach thousands of buyers and renters across Romania.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-bold text-sm transition"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_business</span>
            Join Luoro
          </Link>
        </div>
      </div>
    </Layout>
  );
}
