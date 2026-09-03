import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '@/context/I18nContext';
import Modal from '@/components/ui/Modal';
import FilterPanel from '@/pages/Search/filter/FilterPanel';
import { DEFAULT_FILTERS, filtersToParams } from '@/pages/Search/filter/state';

const PROPERTY_TYPES = [
  { value: 'any', label: 'Any type', icon: null },
  { value: 'apartment', label: 'Apartment', icon: 'apartment' },
  { value: 'house', label: 'House', icon: 'house' },
  { value: 'land', label: 'Land', icon: 'terrain' },
  { value: 'commercial', label: 'Commercial', icon: 'storefront' },
];

const TABS = [
  { key: 'buy', label: 'Buy' },
  { key: 'rent', label: 'Rent' },
  { key: 'complex', label: 'Complex' },
];

export default function HeroSearch() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState('buy');
  const [propType, setPropType] = useState('any');
  const [location, setLocation] = useState('');
  const [typeOpen, setTypeOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [draftSubtypes, setDraftSubtypes] = useState([]);
  const typeRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (typeRef.current && !typeRef.current.contains(e.target)) setTypeOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const setDraftKey = (key, val) => setDraft(d => ({ ...d, [key]: val }));

  const isComplex = tab === 'complex';

  const buildParams = () => {
    const effMode = tab === 'rent' ? 'rent' : draft.mode;
    const params = filtersToParams({ ...draft, mode: effMode }, isComplex ? 'any' : propType, draftSubtypes, { q: location });
    if (isComplex) { params.set('type', 'complex'); params.delete('subtypes'); }
    return params;
  };

  const handleSearch = () => navigate(`/search?${buildParams().toString()}`);

  const openFilters = () => {
    setDraft(d => ({ ...d, mode: tab === 'rent' ? 'rent' : 'sale' }));
    setFilterOpen(true);
  };

  const applyFilters = () => {
    if (!isComplex) setTab(draft.mode === 'rent' ? 'rent' : 'buy');
    navigate(`/search?${buildParams().toString()}`);
    setFilterOpen(false);
  };

  const resetFilters = (alsoFeatures) => {
    setDraft(d => {
      if (alsoFeatures) return { ...DEFAULT_FILTERS, mode: d.mode };
      const kept = {};
      for (const [k, v] of Object.entries(d)) {
        if (typeof v === 'boolean' || Array.isArray(v)) kept[k] = v;
      }
      return { ...DEFAULT_FILTERS, ...kept, mode: d.mode };
    });
  };

  const handleModalType = (nt) => { setPropType(nt); setDraftSubtypes([]); };

  const currentType = PROPERTY_TYPES.find(tp => tp.value === propType);

  return (
    <div className="bg-white dark:bg-surface-dark shadow-2xl dark:shadow-primary/10 border border-gray-200 dark:border-gray-800 rounded-xl flex flex-col lg:flex-row">

      <Modal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        maxWidth="max-w-[88vw]"
        className="h-[80vh] flex flex-col overflow-hidden"
        contentClassName="flex-1 flex flex-col min-h-0 overflow-hidden"
      >
        <FilterPanel
          draft={draft}
          onSet={setDraftKey}
          onClose={() => setFilterOpen(false)}
          onApply={applyFilters}
          onReset={resetFilters}
          type={isComplex ? 'any' : propType}
          onType={handleModalType}
          subtypes={draftSubtypes}
          onSubtypes={setDraftSubtypes}
          resultCount={null}
        />
      </Modal>

      {/* Left: search controls */}
      <div className="px-4 py-3 flex flex-col gap-2 flex-1">
        {/* Mode tabs */}
        <div className="flex bg-gray-100 dark:bg-black p-1 rounded-lg w-fit border border-gray-200 dark:border-gray-800">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all whitespace-nowrap ${
                tab === key
                  ? 'bg-white text-primary shadow dark:bg-primary dark:text-white'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {t(`search.${key}`, label)}
            </button>
          ))}
        </div>

        {/* Search row */}
        <div className="flex gap-2 items-center">
          <div className="flex flex-1 border border-gray-300 dark:border-gray-700 rounded-full bg-gray-100 dark:bg-surface-dark min-w-0">
            {/* Type dropdown */}
            <div className="relative shrink-0" ref={typeRef}>
              <button
                onClick={() => !isComplex && setTypeOpen(o => !o)}
                className={`flex items-center gap-1 pl-3.5 pr-2 h-full text-xs font-semibold transition border-r border-gray-300 dark:border-gray-700 whitespace-nowrap rounded-l-full ${
                  isComplex ? 'text-gray-400 cursor-not-allowed' : 'text-primary hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {isComplex ? 'Complex' : currentType?.label}
                {!isComplex && <span className="material-symbols-outlined" style={{ fontSize: 12 }}>expand_more</span>}
              </button>
              {typeOpen && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-1 z-50">
                  {PROPERTY_TYPES.map(({ value, label, icon }) => (
                    <button
                      key={value}
                      onClick={() => { setPropType(value); setDraftSubtypes([]); setTypeOpen(false); }}
                      className={`w-full px-4 py-2.5 text-sm text-left flex items-center gap-2.5 hover:bg-primary/5 dark:hover:bg-primary/10 ${
                        propType === value ? 'text-primary font-semibold bg-primary/10 dark:bg-primary/20' : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {icon && <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 15 }}>{icon}</span>}
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Location input */}
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={t('search.placeholder', 'City, neighborhood, address…')}
              className="flex-1 min-w-0 px-3 py-2 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none border-0 text-sm"
            />

            {/* Filters button — opens the full advanced FilterPanel */}
            <button
              onClick={openFilters}
              className="flex items-center gap-1 px-3 py-2 h-full text-xs font-semibold text-primary border-l border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition whitespace-nowrap rounded-r-full shrink-0"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 13 }}>tune</span>
              {t('search.filters', 'Filters')}
            </button>
          </div>

          <button
            onClick={handleSearch}
            className="shrink-0 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg font-bold shadow-lg shadow-primary/40 transition-all hover:scale-[1.02] flex items-center gap-1 text-sm whitespace-nowrap"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>search</span>
            {t('search.search', 'Search')}
          </button>
        </div>
      </div>

      {/* Right: map preview */}
      <div
        onClick={() => navigate('/search?map=1')}
        className="relative flex-none cursor-pointer overflow-hidden lg:w-[30%] h-[150px] lg:h-auto rounded-b-xl lg:rounded-r-xl lg:rounded-bl-none"
        style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e3a5f 50%,#1e40af 100%)' }}
      >
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.15) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="material-symbols-outlined text-white/30" style={{ fontSize: 48 }}>map</span>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity duration-300">
          <div className="bg-black/65 backdrop-blur-sm rounded-2xl px-4 py-3 text-white text-center shadow-2xl">
            <span className="material-symbols-outlined block text-primary" style={{ fontSize: 28 }}>travel_explore</span>
            <p className="font-bold text-xs mt-1">{t('map.searchOnMap', 'Search on Map')}</p>
            <p className="text-[10px] text-white/70">{t('map.clickToExplore', 'Click to explore & draw')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
