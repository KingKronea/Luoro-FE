import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PropertyCard from '@/components/common/PropertyCard';
import MapContainer from '@/components/common/MapContainer';
import MapControls from '@/components/common/MapControls';
import { useProperties } from '@/hooks/useProperties';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';
import { useMapMarkers } from '@/hooks/useMapMarkers';
import { clsx } from '@/utils/format';
import Modal from '@/components/ui/Modal';

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest first' },
  { value: 'price_asc',  label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'area_desc',  label: 'Largest first' },
];

const ROOM_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4+' },
];

const CONDITION_OPTIONS = [
  { value: 'new',         label: 'New build' },
  { value: 'good',        label: 'Good' },
  { value: 'renovation',  label: 'Needs renovation' },
];

const SUBTYPE_OPTIONS = ['Studio', 'Penthouse', 'Loft', 'Duplex', 'Villa', 'Townhouse', 'Detached', 'Semi-detached'];
const HEATING_OPTIONS = ['Central', 'Gas', 'Electric', 'Heat pump', 'Underfloor'];
const FLOOR_OPTIONS = ['Ground', '1–3', '4–7', '8–15', '16+'];
const YEAR_RANGES = ['Pre-1990', '1990–2000', '2000–2010', '2010–2020', '2020+'];

function SearchBar({ value, onChange, onSearch, onOpenFilters }) {
  return (
    <div className="relative group flex-1 max-w-2xl">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>search</span>
      </div>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSearch()}
        placeholder="Search city, neighbourhood, address…"
        className="block w-full pl-10 pr-24 py-2 border border-gray-300 dark:border-gray-800 rounded-full leading-5 bg-gray-100 dark:bg-surface-dark text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
      />
      <div className="absolute inset-y-0 right-1 flex items-center my-1">
        <button
          title="Open advanced filters"
          onClick={onOpenFilters}
          className="flex items-center gap-1 text-primary px-3 py-1 border-l border-gray-300 dark:border-gray-700 h-full rounded-r-full text-xs font-medium bg-gray-50 dark:bg-black/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          <span className="material-symbols-outlined text-sm">tune</span> Filters
        </button>
      </div>
    </div>
  );
}

function SortDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const current = SORT_OPTIONS.find(o => o.value === value);
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary transition"
      >
        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>sort</span>
        {current?.label}
        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>expand_more</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl py-1 z-50">
          {SORT_OPTIONS.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}
              className={clsx('w-full px-4 py-2 text-left text-xs hover:bg-gray-50 dark:hover:bg-gray-800',
                value === o.value ? 'text-primary font-bold' : 'text-gray-700 dark:text-gray-300')}
            >{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPanel({ onClose, mode, onMode, rooms, onRooms, minPrice, onMinPrice, maxPrice, onMaxPrice, minArea, onMinArea, maxArea, onMaxArea, condition, onCondition, extra, onExtra }) {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-black text-gray-900 dark:text-white rounded-[12px]">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-start shrink-0 gap-4">
        <div className="flex-1 min-w-0">
          <div className="relative inline-block">
            <select style={{ fontSize: 17, fontWeight: 800 }} className="bg-transparent border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-[10px] focus:ring-1 focus:ring-primary focus:border-primary appearance-none cursor-pointer transition-colors h-[52px] pl-4 pr-10 min-w-[300px]">
              <option value="any">Any type</option>
              <option value="apartment">Apartment</option>
              <option value="house">House</option>
              <option value="land">Land</option>
              <option value="commercial">Commercial</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
              <span className="material-symbols-outlined text-sm">expand_more</span>
            </div>
          </div>
        </div>
        <div className="flex items-start gap-3 flex-shrink-0">
          <div className="flex flex-col items-stretch gap-1.5">
            <div className="flex bg-gray-100 dark:bg-surface-dark rounded-lg p-1 border border-gray-200 dark:border-gray-800">
              <button onClick={() => onMode('sale')} className={clsx('flex-1 px-5 py-1.5 rounded-md text-sm font-bold transition shadow-sm', mode !== 'rent' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#1a1a1a]')}>
                Buy
              </button>
              <button onClick={() => onMode('rent')} className={clsx('flex-1 px-5 py-1.5 rounded-md text-sm font-bold transition shadow-sm', mode === 'rent' ? 'bg-primary text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-[#1a1a1a]')}>
                Rent
              </button>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-surface-dark rounded-full p-2 transition">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      {/* Main Grid Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Column 1: Interior */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 mb-3">
              <span className="material-symbols-outlined text-primary text-sm">chair</span>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Interior</h3>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Rooms</label>
              <div className="flex gap-1.5 flex-wrap">
                {ROOM_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => onRooms(rooms === value ? '' : value)}
                    className={clsx('w-9 h-7 rounded-full text-xs font-semibold border transition', rooms === value ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Subtype</label>
              <div className="flex gap-1.5 flex-wrap">
                {SUBTYPE_OPTIONS.map(st => (
                  <button
                    key={st}
                    onClick={() => onExtra('subtype', extra.subtype === st ? '' : st)}
                    className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold border transition', extra.subtype === st ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{st}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Floor</label>
              <div className="flex gap-1.5 flex-wrap">
                {FLOOR_OPTIONS.map(f => (
                  <button
                    key={f}
                    onClick={() => onExtra('floor', extra.floor === f ? '' : f)}
                    className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold border transition', extra.floor === f ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{f}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Basic Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 mb-3">
              <span className="material-symbols-outlined text-primary text-sm">analytics</span>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Basic Details</h3>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Price Range (€)</label>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minPrice} onChange={e => onMinPrice(e.target.value)} className="w-full h-10 px-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark rounded-[10px] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                <input type="number" placeholder="Max" value={maxPrice} onChange={e => onMaxPrice(e.target.value)} className="w-full h-10 px-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark rounded-[10px] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Usable Area (m²)</label>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minArea} onChange={e => onMinArea(e.target.value)} className="w-full h-10 px-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark rounded-[10px] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                <input type="number" placeholder="Max" value={maxArea} onChange={e => onMaxArea(e.target.value)} className="w-full h-10 px-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-surface-dark rounded-[10px] text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
              </div>
            </div>
          </div>

          {/* Column 3: Construction */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 mb-3">
              <span className="material-symbols-outlined text-primary text-sm">construction</span>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Construction</h3>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Condition</label>
              <div className="flex gap-1.5 flex-wrap">
                {CONDITION_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => onCondition(condition === value ? '' : value)}
                    className={clsx('px-3 py-1 rounded-full text-xs font-semibold border transition', condition === value ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Year Built</label>
              <div className="flex gap-1.5 flex-wrap">
                {YEAR_RANGES.map(y => (
                  <button
                    key={y}
                    onClick={() => onExtra('year', extra.year === y ? '' : y)}
                    className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold border transition', extra.year === y ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{y}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block">Heating</label>
              <div className="flex gap-1.5 flex-wrap">
                {HEATING_OPTIONS.map(h => (
                  <button
                    key={h}
                    onClick={() => onExtra('heating', extra.heating === h ? '' : h)}
                    className={clsx('px-2.5 py-1 rounded-full text-xs font-semibold border transition', extra.heating === h ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary')}
                  >{h}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 4: Features */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 mb-3">
              <span className="material-symbols-outlined text-primary text-sm">stars</span>
              <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">Features</h3>
            </div>
            <div className="flex flex-col gap-3">
              {[
                ['parking', 'Parking'],
                ['garden', 'Garden'],
                ['pool', 'Pool'],
                ['petFriendly', 'Pet-friendly'],
                ['furnished', 'Furnished'],
                ['enSuite', 'En-suite'],
                ['newlyAdded', 'New this week'],
              ].map(([key, label]) => {
                const isActive = !!extra[key];
                return (
                  <label key={key} className="flex items-center gap-3 cursor-pointer group select-none">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isActive}
                      onChange={e => onExtra(key, e.target.checked)}
                    />
                    <div
                      className={clsx('w-4 h-4 rounded-[4px] flex items-center justify-center border transition-all',
                        isActive
                          ? 'bg-primary border-primary text-white shadow-sm shadow-primary/30'
                          : 'bg-gray-50 dark:bg-surface-dark border-gray-300 dark:border-gray-700 group-hover:border-primary text-transparent'
                      )}
                    >
                      <svg width="10" height="8" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="1.5 5 4.5 8 10.5 1.5" />
                      </svg>
                    </div>
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition">{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function CompareBar({ compared, onClear, onCompare }) {
  if (!compared.length) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] flex items-center gap-3 bg-white dark:bg-surface-dark border border-primary/40 rounded-2xl shadow-2xl px-5 py-3">
      <span className="material-symbols-outlined text-primary">compare_arrows</span>
      <span className="text-xs font-bold text-gray-900 dark:text-white">Compare</span>
      <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-black flex items-center justify-center">{compared.length}</span>
      <div className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />
      <button onClick={onClear} className="text-[10px] font-semibold text-gray-400 hover:text-gray-700 dark:hover:text-white transition">Clear</button>
      <button onClick={onCompare} className="text-xs font-bold text-white bg-primary hover:bg-primary-dark px-4 py-1.5 rounded-xl transition">Compare Now</button>
    </div>
  );
}

function sortProperties(list, sort) {
  return [...list].sort((a, b) => {
    if (sort === 'price_asc')  return (a.priceNum || 0) - (b.priceNum || 0);
    if (sort === 'price_desc') return (b.priceNum || 0) - (a.priceNum || 0);
    if (sort === 'area_desc')  return (b.area || b.surfaceNum || 0) - (a.area || a.surfaceNum || 0);
    return new Date(b.listedDate || 0) - new Date(a.listedDate || 0);
  });
}

function filterProperties(list, { query, mode, type, rooms, minPrice, maxPrice, minArea, maxArea, condition }) {
  return list.filter(p => {
    if (mode && mode !== 'all') {
      const isRent = p.mode === 'rent' || p.mode === 'rental';
      if (mode === 'rent' && !isRent) return false;
      if (mode === 'sale' && isRent) return false;
    }
    if (type && type !== 'any') {
      if (p.type !== type) return false;
    }
    if (query) {
      const q = query.toLowerCase();
      const searchable = `${p.title} ${p.city} ${p.neighborhood} ${p.address} ${p.county}`.toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    if (rooms) {
      const r = parseInt(rooms);
      const pr = parseInt(p.rooms);
      if (rooms === '4') { if (isNaN(pr) || pr < 4) return false; }
      else { if (pr !== r) return false; }
    }
    if (minPrice) { if ((p.priceNum || 0) < +minPrice) return false; }
    if (maxPrice) { if ((p.priceNum || 0) > +maxPrice) return false; }
    const area = p.area || p.surfaceNum;
    if (minArea) { if (!area || area < +minArea) return false; }
    if (maxArea) { if (!area || area > +maxArea) return false; }
    if (condition) { if ((p.condition || '').toLowerCase() !== condition) return false; }
    return true;
  });
}

function filterByBounds(list, bounds) {
  if (!bounds) return list;
  return list.filter(p => {
    const lng = parseFloat(p.lng ?? p.longitude);
    const lat = parseFloat(p.lat ?? p.latitude);
    if (!lng || !lat || isNaN(lng) || isNaN(lat)) return false;
    return bounds.contains([lng, lat]);
  });
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { compared, toggle: toggleCompare, isCompared, clear: clearCompare } = useCompare();

  const [query, setQuery]           = useState(searchParams.get('q') || '');
  const [sort, setSort]             = useState('newest');
  const [view, setView]             = useState('split');
  const [mapInstance, setMapInstance] = useState(null);
  const [mapBounds, setMapBounds]   = useState(null);
  const [drawArea, setDrawArea]     = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state (client-side, not reflected in URL for simplicity)
  const [filterMode,     setFilterMode]     = useState(searchParams.get('mode') || 'all');
  const [filterRooms,    setFilterRooms]    = useState('');
  const [filterMinPrice, setFilterMinPrice] = useState('');
  const [filterMaxPrice, setFilterMaxPrice] = useState('');
  const [filterMinArea,  setFilterMinArea]  = useState('');
  const [filterMaxArea,  setFilterMaxArea]  = useState('');
  const [filterCondition,setFilterCondition]= useState('');
  const [filterExtra,    setFilterExtra]    = useState({});

  const updateExtra = (key, val) => setFilterExtra(e => ({ ...e, [key]: val }));

  const mode = filterMode;
  const type = searchParams.get('type') || 'any';

  // Update bounds whenever the map moves
  useEffect(() => {
    if (!mapInstance) return;
    const onMove = () => setMapBounds(mapInstance.getBounds());
    mapInstance.on('moveend', onMove);
    // Set initial bounds immediately
    setMapBounds(mapInstance.getBounds());
    return () => mapInstance.off('moveend', onMove);
  }, [mapInstance]);

  // Clear bounds filter when switching to list-only view
  useEffect(() => {
    if (view === 'list') setMapBounds(null);
  }, [view]);

  // Geocode and fly to query when it changes in URL
  useEffect(() => {
    const q = searchParams.get('q');
    if (!q || !mapInstance) return;
    
    fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          mapInstance.flyTo({ center: [lon, lat], zoom: 12 });
        }
      })
      .catch(console.error);
  }, [searchParams.get('q'), mapInstance]);

  const apiFilters = useMemo(() => {
    const f = { sort, limit: 500 };
    if (filterMode && filterMode !== 'all') f.mode = filterMode;
    if (type && type !== 'any') f.type = type;
    if (query) f.q = query;
    if (filterRooms) f.rooms = filterRooms;
    if (filterMinPrice) f.minPrice = filterMinPrice;
    if (filterMaxPrice) f.maxPrice = filterMaxPrice;
    if (filterMinArea) f.minArea = filterMinArea;
    if (filterMaxArea) f.maxArea = filterMaxArea;
    if (filterCondition) f.condition = filterCondition;
    return f;
  }, [sort, filterMode, type, query, filterRooms, filterMinPrice, filterMaxPrice, filterMinArea, filterMaxArea, filterCondition]);

  const { data: propertiesData, loading: propertiesLoading } = useProperties(apiFilters);
  const allProperties = propertiesData?.data ?? [];

  const filtered = useMemo(
    () => filterProperties(allProperties, {
      query, mode, type,
      rooms: filterRooms,
      minPrice: filterMinPrice, maxPrice: filterMaxPrice,
      minArea: filterMinArea, maxArea: filterMaxArea,
      condition: filterCondition,
    }),
    [allProperties, query, mode, type, filterRooms, filterMinPrice, filterMaxPrice, filterMinArea, filterMaxArea, filterCondition]
  );

  const sorted = useMemo(() => sortProperties(filtered, sort), [filtered, sort]);

  // In split/map view: only show cards whose pin is inside the current viewport
  const displayList = useMemo(
    () => view !== 'list' && mapBounds ? filterByBounds(sorted, mapBounds) : sorted,
    [sorted, mapBounds, view]
  );

  // Markers on map — all sorted properties (not just in-view), clustering handles visibility
  useMapMarkers(mapInstance, sorted);

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams);
    if (query) params.set('q', query); else params.delete('q');
    setSearchParams(params);
  };

  const navSearchBar = <SearchBar value={query} onChange={setQuery} onSearch={handleSearch} onOpenFilters={() => setShowFilters(true)} />;

  return (
    <Layout searchBar={navSearchBar} noFooter>
      {/* Filter panel */}
      <Modal open={showFilters} onClose={() => setShowFilters(false)} maxWidth="max-w-[88vw]" className="h-[80vh] flex flex-col overflow-hidden" contentClassName="flex-1 flex flex-col min-h-0 overflow-hidden">
        <FilterPanel
          onClose={() => setShowFilters(false)}
          mode={filterMode}       onMode={setFilterMode}
          rooms={filterRooms}     onRooms={setFilterRooms}
          minPrice={filterMinPrice} onMinPrice={setFilterMinPrice}
          maxPrice={filterMaxPrice} onMaxPrice={setFilterMaxPrice}
          minArea={filterMinArea}   onMinArea={setFilterMinArea}
          maxArea={filterMaxArea}   onMaxArea={setFilterMaxArea}
          condition={filterCondition} onCondition={setFilterCondition}
          extra={filterExtra}     onExtra={updateExtra}
        />
      </Modal>

      <div className="flex flex-1 min-h-0" style={{ height: 'calc(100vh - 64px)' }}>
        {/* Property list — shows only in-viewport listings when map is visible */}
        {view !== 'map' && (
          <div className={clsx('flex flex-col overflow-y-auto border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-background-dark z-10 shadow-xl', view === 'split' ? 'w-[55%] shrink-0' : 'flex-1')}>
            
            {/* List Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black flex flex-col gap-3 sticky top-0 z-40">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <h1 className="text-lg font-bold text-gray-900 dark:text-white whitespace-nowrap leading-tight">
                      Homes in <span className="text-primary">{query || 'Bucharest'}</span>
                    </h1>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {view !== 'list' && mapBounds ? `${displayList.length.toLocaleString()} in view` : `${sorted.length.toLocaleString()} Results`}
                    </span>
                  </div>
                  <button className="flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                    <span className="material-symbols-outlined text-sm">bookmark_border</span>
                    <span className="hidden sm:inline">Save Search</span>
                  </button>
                  <button className="flex items-center justify-center w-7 h-7 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full hover:border-primary hover:text-primary transition-colors shrink-0" title="Share search">
                    <span className="material-symbols-outlined text-sm">share</span>
                  </button>
                  <button onClick={() => navigate('/search?type=complex')} className="hidden sm:flex items-center gap-1 px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full hover:border-primary hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-sm">apartment</span>
                    <span>Complexes</span>
                  </button>
                  <button onClick={() => navigate('/calculators')} className="hidden md:flex items-center gap-1 px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full hover:border-primary hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-sm">calculate</span>
                    <span>Mortgage</span>
                  </button>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  <SortDropdown value={sort} onChange={setSort} />
                </div>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {displayList.length === 0 ? (
                <div className="py-20 text-center">
                  <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 64 }}>
                    {view !== 'list' && mapBounds ? 'map_search' : 'search_off'}
                  </span>
                  <p className="text-gray-500 dark:text-gray-400 mt-4 font-medium">
                    {view !== 'list' && mapBounds ? 'No listings in this area — try panning or zooming out' : 'No properties match your filters'}
                  </p>
                </div>
              ) : (
                displayList.map(p => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    isSaved={isSaved(p.id)}
                    isCompared={isCompared(p.id)}
                    onSave={toggleSave}
                    onCompare={toggleCompare}
                  />
                ))
              )}
            </div>
            {view === 'list' && (
              <button
                onClick={() => setView('split')}
                className="fixed bottom-6 right-6 z-[120] bg-primary hover:bg-primary-dark text-white shadow-2xl px-5 py-3 rounded-full font-bold flex items-center gap-2 transition"
              >
                <span className="material-symbols-outlined">map</span>
                Show Map
              </button>
            )}
          </div>
        )}

        {/* Map panel */}
        {view !== 'list' && (
          <div className="flex-1 relative">
            <MapContainer
              center={[26.1025, 44.4268]}
              zoom={10}
              onMapReady={m => { window._map = m; setMapInstance(m); }}
            >
              <MapControls
                map={mapInstance}
                listingsInView={displayList.length}
                onAreaChange={setDrawArea}
                view={view}
                setView={setView}
              />
            </MapContainer>
          </div>
        )}
      </div>

      <CompareBar
        compared={compared}
        onClear={clearCompare}
        onCompare={() => navigate('/compare')}
      />
    </Layout>
  );
}
