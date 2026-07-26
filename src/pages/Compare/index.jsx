import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Gallery from '@/components/common/Gallery';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';
import { useI18n } from '@/context/I18nContext';

const COMPARE_SECTIONS = [
  {
    label: 'Overview',
    rows: [
      { key: 'priceNum', label: 'Price', format: (v, fmt) => fmt(v) },
      { key: 'pricePerSqm', label: 'Price/m²', format: (v, fmt) => `${fmt(v)}/m²` },
      { key: 'type', label: 'Type', format: v => v },
      { key: 'city', label: 'City', format: v => v },
    ],
  },
  {
    label: 'Details',
    rows: [
      { key: 'rooms', label: 'Rooms', format: v => v },
      { key: 'bathrooms', label: 'Bathrooms', format: v => v },
      { key: 'area', label: 'Area', format: v => `${v} m²` },
      { key: 'floor', label: 'Floor', format: (v, _, p) => `${v}/${p.totalFloors || '?'}` },
      { key: 'year', label: 'Built', format: v => v },
      { key: 'energyClass', label: 'Energy Class', format: v => v },
    ],
  },
  {
    label: 'Amenities',
    rows: [
      { key: 'parking', label: 'Parking', format: v => v ? '✓' : '—' },
      { key: 'balcony', label: 'Balcony', format: v => (v && v !== '—') ? '✓' : '—' },
      { key: 'address', label: 'Address', format: v => v },
    ],
  },
];

export default function Compare() {
  const navigate = useNavigate();
  const { format } = useCurrency();
  const { t } = useI18n();

  const { data: propsData } = useProperties({});
  const allProps = propsData?.data ?? [];
  const [selected, setSelected] = useState([]);
  const [sort, setSort] = useState('none');

  const [searchQ, setSearchQ] = useState('');
  const suggestions = useMemo(() => {
    if (!searchQ) return [];
    const q = searchQ.toLowerCase();
    return allProps.filter(p =>
      (p.title || '').toLowerCase().includes(q) || (p.city || '').toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQ, allProps]);

  const add = (p) => {
    if (selected.length >= 4 || selected.find(s => s.id === p.id)) return;
    setSelected(s => [...s, p]);
    setSearchQ('');
  };

  const remove = (id) => setSelected(s => s.filter(p => p.id !== id));

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Compare Properties</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Add up to 4 properties to compare side by side</p>
        </div>

        {/* Search to add */}
        {selected.length < 4 && (
          <div className="relative mb-8 max-w-md">
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>search</span>
              </span>
              <input
                type="text"
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                placeholder="Search to add property…"
                className="w-full h-10 pl-10 pr-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-surface-dark text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary"
              />
            </div>
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl py-1 z-50">
                {suggestions.map(p => (
                  <button key={p.id} onClick={() => add(p)} className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3">
                    {p.photo && <img src={p.photo} alt="" className="w-10 h-8 rounded object-cover shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-gray-900 dark:text-white font-medium truncate">{p.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{p.city} · {format(p.priceNum)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {selected.length === 0 ? (
          <div className="py-20 text-center">
            <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 64 }}>compare_arrows</span>
            <p className="text-gray-500 dark:text-gray-400 mt-4">Search above to add properties to compare</p>
          </div>
        ) : (
          <>
            {/* Sort control */}
            <div className="flex items-center gap-2 mb-4">
              <label className="text-xs text-gray-500 dark:text-gray-400">Sort by:</label>
              <select
                value={sort}
                onChange={e => setSort(e.target.value)}
                className="text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a1a1a] text-gray-700 dark:text-gray-300 rounded-lg px-2 py-1"
              >
                <option value="none">Order added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Largest first</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="w-32 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide py-3 pr-4">Feature</th>
                    {[...selected].sort((a, b) => {
                      if (sort === 'price_asc')  return (a.priceNum || 0) - (b.priceNum || 0);
                      if (sort === 'price_desc') return (b.priceNum || 0) - (a.priceNum || 0);
                      if (sort === 'area_desc')  return (b.area || 0) - (a.area || 0);
                      return 0;
                    }).map(p => {
                      const photos = p.photos?.length ? p.photos : p.photo ? [p.photo] : [];
                      return (
                        <th key={p.id} className="min-w-[220px] text-left align-top pb-3 px-3">
                          <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] overflow-hidden">
                            {photos.length > 0 ? (
                              <Gallery photos={photos} carousel className="h-36 w-full" />
                            ) : (
                              <div className="h-36 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 32 }}>image</span>
                              </div>
                            )}
                            <div className="p-3">
                              <Link to={`/property/${p.id}`} className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary line-clamp-2 block">{p.title}</Link>
                              <p className="text-primary font-extrabold text-base mt-1">{format(p.priceNum)}</p>
                            </div>
                            <div className="px-3 pb-3">
                              <button onClick={() => remove(p.id)} className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1">
                                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span> Remove
                              </button>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_SECTIONS.map(({ label, rows }) => (
                    <React.Fragment key={label}>
                      {/* Section header row */}
                      <tr>
                        <td colSpan={selected.length + 1} className="pt-5 pb-1">
                          <span className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-widest">{label}</span>
                        </td>
                      </tr>
                      {rows.map(({ key, label: rowLabel, format: fmt }) => (
                        <tr key={key} className="border-t border-gray-100 dark:border-[#1a1a1a]">
                          <td className="py-3 pr-4 text-xs font-semibold text-gray-500 dark:text-gray-400">{rowLabel}</td>
                          {selected.map(p => (
                            <td key={p.id} className="py-3 px-3 text-sm text-gray-900 dark:text-white">
                              {p[key] != null ? fmt(p[key], format, p) : <span className="text-gray-300 dark:text-gray-700">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
