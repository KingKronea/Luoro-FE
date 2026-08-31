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

function SearchBar({ value, onChange, onSearch }) {
  return (
    <div className="flex items-center bg-gray-100 dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-full px-3 h-10 gap-2 flex-1">
      <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>search</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onSearch()}
        placeholder="City, neighborhood, address…"
        className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none border-0"
      />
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

function FilterPanel({ mode, onMode, rooms, onRooms, minPrice, onMinPrice, maxPrice, onMaxPrice, minArea, onMaxArea, maxArea, onMinArea, condition, onCondition, extra, onExtra }) {
  return (
    <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black px-4 py-3 space-y-4">
      {/* Buy / Rent toggle */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Listing</span>
        <div className="flex gap-1.5">
          {[['all','All'], ['sale','Buy'], ['rent','Rent']].map(([v, l]) => (
            <button
              key={v}
              onClick={() => onMode(v)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                mode === v
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{l}</button>
          ))}
        </div>
      </div>

      {/* Rooms */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Rooms</span>
        <div className="flex gap-1.5">
          {ROOM_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => onRooms(rooms === value ? '' : value)}
              className={`w-9 h-7 rounded-full text-xs font-semibold border transition ${
                rooms === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{label}</button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Price</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min €"
            value={minPrice}
            onChange={e => onMinPrice(e.target.value)}
            className="w-24 h-7 px-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark rounded-lg text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary"
          />
          <span className="text-gray-400 text-xs">—</span>
          <input
            type="number"
            placeholder="Max €"
            value={maxPrice}
            onChange={e => onMaxPrice(e.target.value)}
            className="w-24 h-7 px-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark rounded-lg text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Area range */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Area m²</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minArea}
            onChange={e => onMinArea(e.target.value)}
            className="w-24 h-7 px-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark rounded-lg text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary"
          />
          <span className="text-gray-400 text-xs">—</span>
          <input
            type="number"
            placeholder="Max"
            value={maxArea}
            onChange={e => onMaxArea(e.target.value)}
            className="w-24 h-7 px-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-surface-dark rounded-lg text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Condition */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Condition</span>
        <div className="flex gap-1.5 flex-wrap">
          {CONDITION_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => onCondition(condition === value ? '' : value)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                condition === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{label}</button>
          ))}
        </div>
      </div>

      {/* Subtype */}
      <div className="flex items-start gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0 pt-1">Subtype</span>
        <div className="flex gap-1.5 flex-wrap">
          {SUBTYPE_OPTIONS.map(st => (
            <button
              key={st}
              onClick={() => onExtra('subtype', extra.subtype === st ? '' : st)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                extra.subtype === st
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{st}</button>
          ))}
        </div>
      </div>

      {/* Floor */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Floor</span>
        <div className="flex gap-1.5 flex-wrap">
          {FLOOR_OPTIONS.map(f => (
            <button
              key={f}
              onClick={() => onExtra('floor', extra.floor === f ? '' : f)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                extra.floor === f
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{f}</button>
          ))}
        </div>
      </div>

      {/* Year built */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Year built</span>
        <div className="flex gap-1.5 flex-wrap">
          {YEAR_RANGES.map(y => (
            <button
              key={y}
              onClick={() => onExtra('year', extra.year === y ? '' : y)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                extra.year === y
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{y}</button>
          ))}
        </div>
      </div>

      {/* Heating */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase w-20 shrink-0">Heating</span>
        <div className="flex gap-1.5 flex-wrap">
          {HEATING_OPTIONS.map(h => (
            <button
              key={h}
              onClick={() => onExtra('heating', extra.heating === h ? '' : h)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                extra.heating === h
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >{h}</button>
          ))}
        </div>
      </div>

      {/* Boolean toggles */}
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {[
          ['parking', 'Parking'],
          ['garden', 'Garden'],
          ['pool', 'Pool'],
          ['petFriendly', 'Pet-friendly'],
          ['furnished', 'Furnished'],
          ['enSuite', 'En-suite'],
          ['newlyAdded', 'New this week'],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={!!extra[key]}
              onChange={e => onExtra(key, e.target.checked)}
              style={{ accentColor: '#2563EB' }}
            />
            {label}
          </label>
        ))}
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
  const [showFilters, setShowFilters] = useState(true);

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

  const navSearchBar = <SearchBar value={query} onChange={setQuery} onSearch={handleSearch} />;

  return (
    <Layout searchBar={navSearchBar} noFooter>
      {/* Top bar */}
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-black px-4 h-12 flex items-center gap-3">
        <button
          onClick={() => setShowFilters(f => !f)}
          className={clsx('flex items-center gap-1 px-3 py-1.5 border rounded-lg text-xs font-medium transition',
            showFilters ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary')}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>tune</span>
          Filters
        </button>
        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap">
          {view !== 'list' && mapBounds
            ? <>{displayList.length.toLocaleString()} <span className="text-gray-400">in view</span></>
            : <>{sorted.length.toLocaleString()} listings</>
          }
        </span>
        <div className="flex-1" />
        <SortDropdown value={sort} onChange={setSort} />
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-primary transition px-2 py-1">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>favorite</span>
            <span className="hidden sm:inline">Save Search</span>
          </button>
          <button className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-primary transition px-2 py-1">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>share</span>
            <span className="hidden sm:inline">Share</span>
          </button>
          <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
          <button onClick={() => navigate('/search?type=complex')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-primary transition px-2 py-1">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>business</span>
            <span className="hidden sm:inline">Complexes</span>
          </button>
          <button onClick={() => navigate('/calculators')} className="flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-primary transition px-2 py-1">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calculate</span>
            <span className="hidden md:inline">Mortgage</span>
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <FilterPanel
          mode={filterMode}       onMode={setFilterMode}
          rooms={filterRooms}     onRooms={setFilterRooms}
          minPrice={filterMinPrice} onMinPrice={setFilterMinPrice}
          maxPrice={filterMaxPrice} onMaxPrice={setFilterMaxPrice}
          minArea={filterMinArea}   onMinArea={setFilterMinArea}
          maxArea={filterMaxArea}   onMaxArea={setFilterMaxArea}
          condition={filterCondition} onCondition={setFilterCondition}
          extra={filterExtra}     onExtra={updateExtra}
        />
      )}

      <div className="flex flex-1 min-h-0" style={{ height: showFilters ? 'calc(100vh - 64px - 48px - 226px)' : 'calc(100vh - 64px - 48px)' }}>
        {/* Property list — shows only in-viewport listings when map is visible */}
        {view !== 'map' && (
          <div className={clsx('flex flex-col overflow-y-auto', view === 'split' ? 'w-[60%] shrink-0' : 'flex-1')}>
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
