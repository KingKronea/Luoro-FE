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
import FilterPanel from './filter/FilterPanel';
import { DEFAULT_FILTERS, deriveBasics, filtersFromParams, subtypesFromParams } from './filter/state';

/* sort menu — mirrors search_page_v100.html #sort-menu; `types` gates visibility */
const ALL_TYPES = ['any', 'apartment', 'house', 'land', 'commercial'];
const SORT_OPTIONS = [
  { value: 'price-asc',         short: '€ ↑ Price',  label: 'Price (Low to High)',        icon: '€↑',            types: ALL_TYPES },
  { value: 'price-desc',        short: '€ ↓ Price',  label: 'Price (High to Low)',        icon: '€↓',            types: ALL_TYPES },
  { value: 'newest',            short: 'Newest',     label: 'Newest first',               mi: 'schedule',        types: ALL_TYPES },
  { value: 'area-asc',          short: 'Area ↑',     label: 'Usable area (Small → Large)', mi: 'square_foot',    types: ['apartment', 'house', 'commercial'] },
  { value: 'area-desc',         short: 'Area ↓',     label: 'Usable area (Large → Small)', mi: 'square_foot',    types: ['apartment', 'house', 'commercial'] },
  { value: 'sqm-asc',           short: '€/m² ↑',     label: 'Price per m² (Low to High)', icon: '€/m²↑',          types: ['any', 'apartment', 'house', 'commercial'] },
  { value: 'sqm-desc',          short: '€/m² ↓',     label: 'Price per m² (High to Low)', icon: '€/m²↓',          types: ['any', 'apartment', 'house', 'commercial'] },
  { value: 'lot-asc',           short: 'Lot ↑',      label: 'Lot size (Small → Large)',   mi: 'landscape',       types: ['house', 'land'] },
  { value: 'lot-desc',          short: 'Lot ↓',      label: 'Lot size (Large → Small)',   mi: 'landscape',       types: ['house', 'land'] },
  { value: 'dist-center-asc',   short: 'Nearest',    label: 'Closest to area centre',     mi: 'my_location',     types: ALL_TYPES },
  { value: 'dist-center-desc',  short: 'Furthest',   label: 'Furthest from area centre',  mi: 'location_searching', types: ALL_TYPES },
];

const PER_PAGE = 8;
const TYPE_LABEL = {
  any: 'Homes', apartment: 'Apartments', house: 'Houses', land: 'Land plots', commercial: 'Commercial spaces',
};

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

function SortDropdown({ value, onChange, type = 'any' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const opts = SORT_OPTIONS.filter(o => o.types.includes(type));
  const current = SORT_OPTIONS.find(o => o.value === value) || opts[0];
  const glyph = (o) => o.icon
    ? <span className="text-[11px] font-black text-gray-400 w-8 leading-none shrink-0">{o.icon}</span>
    : <span className="material-symbols-outlined text-gray-400 text-base shrink-0" style={{ width: 24 }}>{o.mi}</span>;
  return (
    <div className="relative z-50" ref={ref}>
      <button
        title="Change how results are sorted"
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between gap-2 text-sm font-bold text-gray-900 dark:text-white hover:text-primary transition bg-gray-100 dark:bg-surface-dark px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer select-none"
        style={{ width: 172, minWidth: 172 }}
      >
        <span className="truncate text-left flex-1">{current?.short}</span>
        <span className="material-symbols-outlined text-lg">expand_more</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-72 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl py-1 z-[9999]">
          {opts.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}
              className={clsx('w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition border-l-4',
                value === o.value
                  ? 'border-primary text-primary font-bold bg-gray-50 dark:bg-gray-800'
                  : 'border-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800')}
            >
              {glyph(o)}
              <span>{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="flex gap-4 bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-4 animate-pulse">
      <div className="w-56 h-40 rounded-lg bg-gray-200 dark:bg-gray-800 shrink-0" />
      <div className="flex-1 space-y-3 py-1">
        <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="h-6 w-1/3 rounded bg-gray-200 dark:bg-gray-800" />
        <div className="flex gap-2 pt-2">
          <div className="h-5 w-16 rounded bg-gray-200 dark:bg-gray-800" />
          <div className="h-5 w-16 rounded bg-gray-200 dark:bg-gray-800" />
          <div className="h-5 w-16 rounded bg-gray-200 dark:bg-gray-800" />
        </div>
      </div>
    </div>
  );
}

function Pager({ page, totalPages, total, onPage }) {
  if (totalPages <= 1) return null;
  const maxBtns = 7;
  let start = Math.max(1, page - Math.floor(maxBtns / 2));
  let end = Math.min(totalPages, start + maxBtns - 1);
  if (end - start < maxBtns - 1) start = Math.max(1, end - maxBtns + 1);
  const nums = [];
  for (let i = start; i <= end; i++) nums.push(i);
  const btn = 'w-8 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center';
  return (
    <div>
      <div className="flex items-center justify-center gap-1.5 py-4">
        <button onClick={() => onPage(page - 1)} disabled={page === 1}
          className={clsx(btn, 'bg-gray-100 dark:bg-elevated-dark text-gray-500', page === 1 ? 'opacity-30 pointer-events-none' : 'hover:text-primary')}>
          <span className="material-symbols-outlined text-sm">chevron_left</span>
        </button>
        {start > 1 && <>
          <button onClick={() => onPage(1)} className={clsx(btn, 'bg-gray-100 dark:bg-elevated-dark text-gray-600 dark:text-gray-400 hover:text-primary')}>1</button>
          {start > 2 && <span className="text-gray-400 text-xs px-1">…</span>}
        </>}
        {nums.map(i => (
          <button key={i} onClick={() => onPage(i)}
            className={clsx(btn, i === page ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-elevated-dark text-gray-600 dark:text-gray-400 hover:text-primary')}>
            {i}
          </button>
        ))}
        {end < totalPages && <>
          {end < totalPages - 1 && <span className="text-gray-400 text-xs px-1">…</span>}
          <button onClick={() => onPage(totalPages)} className={clsx(btn, 'bg-gray-100 dark:bg-elevated-dark text-gray-600 dark:text-gray-400 hover:text-primary')}>{totalPages}</button>
        </>}
        <button onClick={() => onPage(page + 1)} disabled={page === totalPages}
          className={clsx(btn, 'bg-gray-100 dark:bg-elevated-dark text-gray-500', page === totalPages ? 'opacity-30 pointer-events-none' : 'hover:text-primary')}>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
        </button>
      </div>
      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 pb-2">
        Page {page} of {totalPages} · {total.toLocaleString()} results
      </p>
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

const propArea = p => p.area || p.surfaceNum || p.usableArea || 0;
const propLot  = p => p.landArea || p.lotSize || p.lotArea || p.plotArea || 0;
const propSqm  = p => { const a = propArea(p); return a ? (p.priceNum || 0) / a : Infinity; };

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371, toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const propDist = (p, center) => {
  if (!center) return Infinity;
  const lat = parseFloat(p.lat ?? p.latitude), lng = parseFloat(p.lng ?? p.longitude);
  if (isNaN(lat) || isNaN(lng)) return Infinity;
  return haversine(lat, lng, center.lat, center.lng);
};

function sortProperties(list, sort, center) {
  const s = [...list];
  switch (sort) {
    case 'price-asc':        return s.sort((a, b) => (a.priceNum || 0) - (b.priceNum || 0));
    case 'price-desc':       return s.sort((a, b) => (b.priceNum || 0) - (a.priceNum || 0));
    case 'area-asc':         return s.sort((a, b) => propArea(a) - propArea(b));
    case 'area-desc':        return s.sort((a, b) => propArea(b) - propArea(a));
    case 'sqm-asc':          return s.sort((a, b) => propSqm(a) - propSqm(b));
    case 'sqm-desc':         return s.sort((a, b) => propSqm(b) - propSqm(a));
    case 'lot-asc':          return s.sort((a, b) => propLot(a) - propLot(b));
    case 'lot-desc':         return s.sort((a, b) => propLot(b) - propLot(a));
    case 'dist-center-asc':  return s.sort((a, b) => propDist(a, center) - propDist(b, center));
    case 'dist-center-desc': return s.sort((a, b) => propDist(b, center) - propDist(a, center));
    default:                 return s.sort((a, b) => new Date(b.listedDate || 0) - new Date(a.listedDate || 0));
  }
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
      if (isNaN(pr) || pr < r) return false;   // combo value is a minimum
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
  const [sort, setSort]             = useState('price-asc');
  const [view, setView]             = useState('split');
  const [mapInstance, setMapInstance] = useState(null);
  const [mapBounds, setMapBounds]   = useState(null);
  const [drawArea, setDrawArea]     = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage]             = useState(1);
  const [locationLabel, setLocationLabel] = useState(searchParams.get('q') || 'Bucharest');
  const [searchSaved, setSearchSaved] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  // Staged advanced-filter state: `draft` is edited live inside the modal,
  // `applied` is what actually drives the results. "Show Results" commits it.
  const [applied, setApplied] = useState(() => filtersFromParams(searchParams));
  const [draft, setDraft]     = useState(applied);
  const [subtypes, setSubtypes] = useState(() => subtypesFromParams(searchParams));
  const [draftSubtypes, setDraftSubtypes] = useState([]);

  const setDraftKey = (key, val) => setDraft(d => ({ ...d, [key]: val }));

  const type = searchParams.get('type') || 'any';
  const setType = (newType) => {
    const params = new URLSearchParams(searchParams);
    if (newType === 'any' || !newType) params.delete('type');
    else params.set('type', newType);
    setSearchParams(params);
    setDraftSubtypes([]);
  };

  const openFilters = () => { setDraft(applied); setDraftSubtypes(subtypes); setShowFilters(true); };

  const applyFilters = () => {
    setApplied(draft);
    setSubtypes(draftSubtypes);
    const params = new URLSearchParams(searchParams);
    if (draft.mode && draft.mode !== 'sale') params.set('mode', draft.mode);
    else params.delete('mode');
    setSearchParams(params);
    setShowFilters(false);
  };

  const resetFilters = (alsoFeatures) => {
    setDraft(d => {
      if (alsoFeatures) return { ...DEFAULT_FILTERS };
      // "filters only" — keep boolean / multi-select feature keys, clear the rest
      const kept = {};
      for (const [k, v] of Object.entries(d)) {
        if (typeof v === 'boolean' || Array.isArray(v)) kept[k] = v;
      }
      return { ...DEFAULT_FILTERS, ...kept };
    });
  };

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

  const appliedBasics = useMemo(() => deriveBasics(applied, type), [applied, type]);

  // If the active sort isn't valid for the current property type, fall back.
  useEffect(() => {
    const ok = SORT_OPTIONS.find(o => o.value === sort && o.types.includes(type));
    if (!ok) setSort('price-asc');
  }, [type, sort]);

  // Keep the server query broad; all numeric / mode narrowing + sorting happen
  // client-side so the live "Show N Results" count stays accurate.
  const apiFilters = useMemo(() => {
    const f = { limit: 500 };
    if (type && type !== 'any') f.type = type;
    if (query) f.q = query;
    return f;
  }, [type, query]);

  const { data: propertiesData, loading: propertiesLoading } = useProperties(apiFilters);
  const allProperties = propertiesData?.data ?? [];

  const filtered = useMemo(
    () => filterProperties(allProperties, { query, type, ...appliedBasics }),
    [allProperties, query, type, appliedBasics]
  );

  // Live "Show N Results" count reflects the *draft* (unsaved) filter state.
  const draftCount = useMemo(
    () => filterProperties(allProperties, { query, type, ...deriveBasics(draft, type) }).length,
    [allProperties, query, type, draft]
  );

  const sortCenter = useMemo(() => {
    if (!sort.startsWith('dist-center') || !mapInstance) return null;
    const c = mapInstance.getCenter();
    return { lat: c.lat, lng: c.lng };
  }, [sort, mapInstance, mapBounds]);

  const sorted = useMemo(() => sortProperties(filtered, sort, sortCenter), [filtered, sort, sortCenter]);

  // In split/map view: only show cards whose pin is inside the current viewport
  const displayList = useMemo(
    () => view !== 'list' && mapBounds ? filterByBounds(sorted, mapBounds) : sorted,
    [sorted, mapBounds, view]
  );

  // Pagination (8/page) over the visible list
  const totalPages = Math.max(1, Math.ceil(displayList.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => displayList.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE),
    [displayList, safePage]
  );
  useEffect(() => { setPage(1); }, [sort, query, type, applied, view]);

  // Markers on map — all sorted properties (not just in-view), clustering handles visibility
  useMapMarkers(mapInstance, sorted);

  // Reverse-geocode the map centre into the "… in <area>" label as the user pans
  useEffect(() => {
    if (!mapInstance) return;
    let timer;
    const update = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const c = mapInstance.getCenter();
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=12&lat=${c.lat}&lon=${c.lng}`)
          .then(r => r.json())
          .then(d => {
            const a = d.address || {};
            const name = a.city || a.town || a.village || a.county || a.state || d.name;
            if (name) setLocationLabel(name);
          })
          .catch(() => {});
      }, 500);
    };
    mapInstance.on('moveend', update);
    return () => { clearTimeout(timer); mapInstance.off('moveend', update); };
  }, [mapInstance]);

  // Keep the label in sync with an explicit text search
  useEffect(() => { if (query) setLocationLabel(query); }, [query]);

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams);
    if (query) params.set('q', query); else params.delete('q');
    setSearchParams(params);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    }).catch(() => {});
  };

  const navSearchBar = <SearchBar value={query} onChange={setQuery} onSearch={handleSearch} onOpenFilters={openFilters} />;

  return (
    <Layout searchBar={navSearchBar} noFooter>
      {/* Advanced filter panel */}
      <Modal open={showFilters} onClose={() => setShowFilters(false)} maxWidth="max-w-[88vw]" className="h-[80vh] flex flex-col overflow-hidden" contentClassName="flex-1 flex flex-col min-h-0 overflow-hidden">
        <FilterPanel
          draft={draft}
          onSet={setDraftKey}
          onClose={() => setShowFilters(false)}
          onApply={applyFilters}
          onReset={resetFilters}
          type={type}
          onType={setType}
          subtypes={draftSubtypes}
          onSubtypes={setDraftSubtypes}
          resultCount={draftCount}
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
                      {TYPE_LABEL[type] || 'Homes'} in <span className="text-primary">{locationLabel || 'Bucharest'}</span>
                    </h1>
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {view !== 'list' && mapBounds ? `${displayList.length.toLocaleString()} in view` : `${sorted.length.toLocaleString()} Results`}
                    </span>
                  </div>
                  <button
                    onClick={() => setSearchSaved(s => !s)}
                    className={clsx('flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full transition-colors',
                      searchSaved ? 'text-primary bg-primary/10' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}
                  >
                    <span className="material-symbols-outlined text-sm">{searchSaved ? 'bookmark' : 'bookmark_border'}</span>
                    <span className="hidden sm:inline">{searchSaved ? 'Saved' : 'Save Search'}</span>
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center justify-center w-7 h-7 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 rounded-full hover:border-primary hover:text-primary transition-colors shrink-0"
                    title={shareCopied ? 'Link copied' : 'Copy a shareable link to this search'}
                  >
                    <span className="material-symbols-outlined text-sm">{shareCopied ? 'check' : 'share'}</span>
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
                  <SortDropdown value={sort} onChange={setSort} type={type} />
                </div>
              </div>
            </div>

            <div className="p-4 space-y-4">
              {propertiesLoading && allProperties.length === 0 ? (
                Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
              ) : displayList.length === 0 ? (
                <div className="py-20 text-center">
                  <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 64 }}>
                    {view !== 'list' && mapBounds ? 'map_search' : 'search_off'}
                  </span>
                  <p className="text-gray-500 dark:text-gray-400 mt-4 font-medium">
                    {view !== 'list' && mapBounds ? 'No listings in this area — try panning or zooming out' : 'No properties match your filters'}
                  </p>
                </div>
              ) : (
                <>
                  {pageItems.map(p => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      isSaved={isSaved(p.id)}
                      isCompared={isCompared(p.id)}
                      onSave={toggleSave}
                      onCompare={toggleCompare}
                    />
                  ))}
                  <Pager
                    page={safePage}
                    totalPages={totalPages}
                    total={displayList.length}
                    onPage={(p) => { setPage(Math.max(1, Math.min(totalPages, p))); }}
                  />
                </>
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
