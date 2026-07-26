import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PropertyCard from '@/components/common/PropertyCard';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';

const TYPES = ['All', 'Apartment', 'House', 'Land', 'Commercial'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'area_desc', label: 'Largest first' },
];

const POI_GROUPS = [
  { icon: 'school', label: 'Schools' },
  { icon: 'local_hospital', label: 'Healthcare' },
  { icon: 'shopping_cart', label: 'Shopping' },
  { icon: 'directions_transit', label: 'Transport' },
  { icon: 'park', label: 'Parks' },
  { icon: 'restaurant', label: 'Dining' },
];

export default function Neighbourhood() {
  const { name } = useParams();
  const { format } = useCurrency();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { isCompared, toggle: toggleCompare } = useCompare();
  const [typeFilter, setTypeFilter] = useState('All');
  const [sort, setSort] = useState('newest');

  const decoded = decodeURIComponent(name || '');

  const { data: propsData } = useProperties(decoded ? { neighborhood: decoded } : null);
  const all = propsData?.data ?? [];

  const properties = useMemo(() => {
    let list = all;
    if (typeFilter !== 'All') {
      list = list.filter(p => (p.type || '').toLowerCase() === typeFilter.toLowerCase());
    }
    const sorted = [...list];
    if (sort === 'price_asc') sorted.sort((a, b) => (a.priceNum || 0) - (b.priceNum || 0));
    else if (sort === 'price_desc') sorted.sort((a, b) => (b.priceNum || 0) - (a.priceNum || 0));
    else if (sort === 'area_desc') sorted.sort((a, b) => (b.area || 0) - (a.area || 0));
    return sorted.slice(0, 12);
  }, [all, typeFilter, sort]);

  const avgPrice = useMemo(() => {
    const prices = all.filter(p => p.priceNum).map(p => p.priceNum);
    if (!prices.length) return null;
    return Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
  }, [all]);

  const avgPricePerSqm = useMemo(() => {
    const vals = all.filter(p => p.pricePerSqm).map(p => p.pricePerSqm);
    if (!vals.length) return null;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [all]);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <Link to="/search" className="hover:text-primary">Search</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">{decoded}</span>
        </nav>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Properties in {decoded}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{all.length} listings in this neighbourhood</p>
        </div>

        {/* Stats cards */}
        {all.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
              <div className="text-xl font-extrabold text-primary">{all.length}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Listings</div>
            </div>
            {avgPrice && (
              <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
                <div className="text-xl font-extrabold text-primary">{format(avgPrice)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Avg. price</div>
              </div>
            )}
            {avgPricePerSqm && (
              <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
                <div className="text-xl font-extrabold text-primary">{format(avgPricePerSqm)}/m²</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Avg. price/m²</div>
              </div>
            )}
            <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
              <div className="text-xl font-extrabold text-primary">{decoded}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Area</div>
            </div>
          </div>
        )}

        {/* POI highlights */}
        <div className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-5 mb-8">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Nearby</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {POI_GROUPS.map(({ icon, label }) => (
              <div key={label} className="text-center">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-1">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }}>{icon}</span>
                </div>
                <div className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="flex flex-wrap gap-2 flex-1">
            {TYPES.map(t => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  typeFilter === t
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-300 dark:border-[#374151] text-gray-500 dark:text-[#9ca3af] hover:border-primary hover:text-primary'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="h-9 px-3 border border-gray-200 dark:border-[#3a3a3a] rounded-lg bg-white dark:bg-[#1a1a1a] text-xs text-gray-700 dark:text-gray-300 focus:outline-none shrink-0"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Results count */}
        {typeFilter !== 'All' && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Showing {properties.length} {typeFilter.toLowerCase()} listings
          </p>
        )}

        {/* Property list */}
        {properties.length > 0 ? (
          <div className="space-y-4">
            {properties.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                isSaved={isSaved(p.id)}
                isCompared={isCompared(p.id)}
                onSave={toggleSave}
                onCompare={toggleCompare}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 64 }}>location_off</span>
            <p className="text-gray-500 dark:text-gray-400 mt-4">
              {all.length > 0 ? `No ${typeFilter.toLowerCase()} listings in ${decoded}` : `No listings found for ${decoded}`}
            </p>
            {typeFilter !== 'All' ? (
              <button onClick={() => setTypeFilter('All')} className="text-primary hover:underline mt-2 block mx-auto">Show all types</button>
            ) : (
              <Link to="/search" className="text-primary hover:underline mt-2 block">Browse all properties →</Link>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
