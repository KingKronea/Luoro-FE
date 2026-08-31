import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '@/context/ThemeContext';

/* ─── single control button ─────────────────────────────────── */
function CtrlBtn({ icon, title, onClick, active = false, danger = false }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={[
        'w-10 h-10 rounded-lg flex items-center justify-center transition shadow-lg',
        'bg-white dark:bg-surface-dark',
        active && !danger ? 'text-primary ring-2 ring-primary/30' : '',
        active && danger ? 'text-red-500 ring-2 ring-red-300/40' : '',
        !active ? 'text-gray-700 dark:text-gray-200 hover:text-primary' : '',
      ].filter(Boolean).join(' ')}
    >
      <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{icon}</span>
    </button>
  );
}

/* ─── POI panel ─────────────────────────────────────────────── */
const POI_CATEGORIES = [
  { icon: 'school', label: 'Schools', color: '#2563EB' },
  { icon: 'local_hospital', label: 'Hospitals', color: '#dc2626' },
  { icon: 'local_grocery_store', label: 'Supermarkets', color: '#059669' },
  { icon: 'train', label: 'Transit', color: '#7c3aed' },
  { icon: 'park', label: 'Parks', color: '#16a34a' },
  { icon: 'restaurant', label: 'Restaurants', color: '#d97706' },
  { icon: 'fitness_center', label: 'Gyms', color: '#0891b2' },
  { icon: 'local_pharmacy', label: 'Pharmacies', color: '#be185d' },
];

function PoiPanel({ onClose }) {
  const [active, setActive] = useState(new Set());
  const toggle = (label) => setActive(s => {
    const n = new Set(s);
    n.has(label) ? n.delete(label) : n.add(label);
    return n;
  });
  return (
    <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl p-4 w-56">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wide">Points of interest</p>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
        </button>
      </div>
      <div className="space-y-1">
        {POI_CATEGORIES.map(({ icon, label, color }) => (
          <button key={label} onClick={() => toggle(label)}
            className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs font-medium transition ${active.has(label) ? 'bg-primary/10 text-primary' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: active.has(label) ? color : undefined }}>{icon}</span>
            {label}
            {active.has(label) && <span className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: color }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Overlay panel ─────────────────────────────────────────── */
function OverlayPanel({ onClose }) {
  const [overlay, setOverlay] = useState('');
  return (
    <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl p-4 w-52">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wide">Map overlays</p>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
        </button>
      </div>
      <div className="space-y-1">
        {[
          { id: 'price_sqm', label: '€/m² heat map', icon: 'payments' },
          { id: 'demand', label: 'Demand index', icon: 'trending_up' },
          { id: 'noise', label: 'Noise levels', icon: 'volume_up' },
          { id: 'flood', label: 'Flood risk', icon: 'water' },
        ].map(({ id, label, icon }) => (
          <button key={id} onClick={() => setOverlay(o => o === id ? '' : id)}
            className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs font-medium transition ${overlay === id ? 'bg-primary/10 text-primary' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{icon}</span>
            {label}
            {overlay === id && <span className="ml-auto material-symbols-outlined text-primary" style={{ fontSize: 14 }}>check</span>}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-gray-400 dark:text-gray-600 mt-3">Overlays are indicative. Data updated monthly.</p>
    </div>
  );
}

/* ─── Commute panel ─────────────────────────────────────────── */
function CommutePanel({ onClose }) {
  const [address, setAddress] = useState('');
  const [mode, setMode] = useState('driving');
  const [minutes, setMinutes] = useState(15);
  return (
    <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl p-4 w-60">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wide">Commute search</p>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
        </button>
      </div>
      <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-3">Find homes within a travel time of a destination.</p>
      <div className="space-y-3">
        <div>
          <label className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 block mb-1">Destination</label>
          <div className="flex gap-2">
            <input value={address} onChange={e => setAddress(e.target.value)} placeholder="e.g. Piața Victoriei"
              className="flex-1 h-9 border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#1a1a1a] rounded-lg px-3 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
            <button title="Drop pin on map" className="w-9 h-9 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400 hover:text-primary hover:bg-primary/10 transition">
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>location_on</span>
            </button>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 block mb-1">Transport</label>
          <div className="flex gap-1">
            {[['driving','directions_car'],['transit','train'],['walking','directions_walk']].map(([m, icon]) => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-[10px] font-semibold border transition ${mode === m ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'}`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>{icon}</span>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <label className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400">Max time</label>
            <span className="text-[10px] font-bold text-primary">{minutes} min</span>
          </div>
          <input type="range" min={5} max={60} step={5} value={minutes} onChange={e => setMinutes(+e.target.value)} className="w-full" style={{ accentColor: '#2563EB' }} />
        </div>
        <button onClick={() => alert('Commute isochrones require backend integration')} className="w-full bg-primary hover:bg-primary-dark text-white py-2 rounded-lg text-xs font-bold transition">
          Show reachable homes
        </button>
      </div>
    </div>
  );
}

/* ─── Draw mode helpers (Turf.js) ───────────────────────────── */
function useDrawMode(map, active, onAreaChange) {
  const points = useRef([]);
  const isDrawing = useRef(false);

  const onMouseDown = useCallback((e) => {
    if (!active || !map) return;
    e.preventDefault();
    isDrawing.current = true;
    points.current = [[e.lngLat.lng, e.lngLat.lat]];
    map.getCanvas().style.cursor = 'crosshair';
  }, [active, map]);

  const onMouseMove = useCallback((e) => {
    if (!isDrawing.current || !active || !map) return;
    points.current.push([e.lngLat.lng, e.lngLat.lat]);
    if (points.current.length >= 3) {
      const closed = [...points.current, points.current[0]];
      updateDrawLayer(map, closed);
    }
  }, [active, map]);

  const onMouseUp = useCallback(() => {
    if (!isDrawing.current || !active || !map) return;
    isDrawing.current = false;
    map.getCanvas().style.cursor = '';
    if (points.current.length >= 3) {
      const closed = [...points.current, points.current[0]];
      const polygon = window.turf?.polygon([closed]);
      onAreaChange?.(polygon);
    } else {
      clearDrawLayer(map);
      onAreaChange?.(null);
    }
  }, [active, map, onAreaChange]);

  useEffect(() => {
    if (!map) return;
    if (active) {
      map.dragPan.disable();
      map.on('mousedown', onMouseDown);
      map.on('mousemove', onMouseMove);
      map.on('mouseup', onMouseUp);
      map.getCanvas().style.cursor = 'crosshair';
    } else {
      map.dragPan.enable();
      map.off('mousedown', onMouseDown);
      map.off('mousemove', onMouseMove);
      map.off('mouseup', onMouseUp);
      map.getCanvas().style.cursor = '';
      points.current = [];
      clearDrawLayer(map);
      onAreaChange?.(null);
    }
    return () => {
      map.dragPan.enable();
      map.off('mousedown', onMouseDown);
      map.off('mousemove', onMouseMove);
      map.off('mouseup', onMouseUp);
    };
  }, [active, map, onMouseDown, onMouseMove, onMouseUp, onAreaChange]);
}

function updateDrawLayer(map, coords) {
  if (!map) return;
  const data = { type: 'Feature', geometry: { type: 'Polygon', coordinates: [coords] } };
  if (map.getSource('draw-area')) {
    map.getSource('draw-area').setData(data);
  } else {
    map.addSource('draw-area', { type: 'geojson', data });
    map.addLayer({ id: 'draw-fill', type: 'fill', source: 'draw-area', paint: { 'fill-color': '#2563EB', 'fill-opacity': 0.1 } });
    map.addLayer({ id: 'draw-line', type: 'line', source: 'draw-area', paint: { 'line-color': '#2563EB', 'line-width': 2, 'line-dasharray': [2, 1] } });
  }
}

function clearDrawLayer(map) {
  if (!map) return;
  if (map.getLayer('draw-fill')) map.removeLayer('draw-fill');
  if (map.getLayer('draw-line')) map.removeLayer('draw-line');
  if (map.getSource('draw-area')) map.removeSource('draw-area');
}

/* ─── Radius mode helper ────────────────────────────────────── */
function useRadiusMode(map, active, radiusKm, onAreaChange) {
  const clickHandler = useCallback((e) => {
    if (!active || !map || !window.turf) return;
    const center = [e.lngLat.lng, e.lngLat.lat];
    const circle = window.turf.circle(center, radiusKm, { steps: 128, units: 'kilometers' });
    onAreaChange?.(circle, center);

    const data = { type: 'FeatureCollection', features: [circle] };
    if (map.getSource('radius-area')) {
      map.getSource('radius-area').setData(data);
    } else {
      map.addSource('radius-area', { type: 'geojson', data });
      map.addLayer({ id: 'radius-fill', type: 'fill', source: 'radius-area', paint: { 'fill-color': '#2563EB', 'fill-opacity': 0.1 } });
      map.addLayer({ id: 'radius-line', type: 'line', source: 'radius-area', paint: { 'line-color': '#2563EB', 'line-width': 2 } });
    }
  }, [active, map, radiusKm, onAreaChange]);

  useEffect(() => {
    if (!map) return;
    if (active) {
      map.on('click', clickHandler);
      map.getCanvas().style.cursor = 'crosshair';
    } else {
      map.off('click', clickHandler);
      map.getCanvas().style.cursor = '';
      if (map.getLayer('radius-fill')) map.removeLayer('radius-fill');
      if (map.getLayer('radius-line')) map.removeLayer('radius-line');
      if (map.getSource('radius-area')) map.removeSource('radius-area');
      onAreaChange?.(null, null);
    }
    return () => map.off('click', clickHandler);
  }, [active, map, clickHandler, onAreaChange]);
}

/* ─── Main MapControls component ────────────────────────────── */
export default function MapControls({ map, listingsInView = 0, onAreaChange, view, setView }) {
  const { isDark } = useTheme();

  const [satellite, setSatellite] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [drawFinished, setDrawFinished] = useState(false);
  const [radiusMode, setRadiusMode] = useState(false);
  const [radiusKm, setRadiusKm] = useState(1);
  const [bufferM, setBufferM] = useState(0);

  const [panel, setPanel] = useState(null); // 'poi' | 'overlay' | 'commute' | null

  /* satellite toggle */
  const toggleSatellite = () => {
    if (!map || !window.maptilersdk) return;
    const sdk = window.maptilersdk;
    const next = !satellite;
    setSatellite(next);
    if (next) {
      map.setStyle('https://api.maptiler.com/maps/satellite/style.json?key=NpX3aDT6ZEUeVVf0C448');
    } else {
      map.setStyle(isDark ? sdk.MapStyle.STREETS.DARK : sdk.MapStyle.STREETS);
    }
  };

  /* draw mode */
  const toggleDraw = () => {
    if (radiusMode) setRadiusMode(false);
    setDrawMode(d => !d);
    setDrawFinished(false);
  };

  const handleDrawArea = useCallback((polygon) => {
    setDrawFinished(!!polygon);
    onAreaChange?.({ type: 'draw', polygon });
  }, [onAreaChange]);

  const cancelDraw = () => {
    setDrawMode(false);
    setDrawFinished(false);
    onAreaChange?.(null);
  };

  /* radius mode */
  const toggleRadius = () => {
    if (drawMode) { setDrawMode(false); setDrawFinished(false); }
    setRadiusMode(r => !r);
  };

  const handleRadiusArea = useCallback((circle, center) => {
    onAreaChange?.(circle ? { type: 'radius', circle, center } : null);
  }, [onAreaChange]);

  /* hooks */
  useDrawMode(map, drawMode, handleDrawArea);
  useRadiusMode(map, radiusMode, radiusKm, handleRadiusArea);

  /* zoom / locate / north */
  const zoomIn = () => map?.zoomIn();
  const zoomOut = () => map?.zoomOut();
  const locate = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => map?.flyTo({ center: [pos.coords.longitude, pos.coords.latitude], zoom: 14 }),
      err => alert('Could not get your location. Please check browser permissions.')
    );
  };
  const resetNorth = () => { map?.rotateTo(0, { duration: 400 }); map?.pitchTo(0, { duration: 400 }); };

  /* fullscreen */
  const toggleFullscreen = () => {
    const el = map?.getContainer()?.parentElement;
    if (!el) return;
    if (!document.fullscreenElement) el.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const togglePanel = (name) => setPanel(p => p === name ? null : name);

  return (
    <>
      {/* Status bar — top left */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 dark:bg-black/80 backdrop-blur-md px-3 py-2 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 flex flex-col gap-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" style={{ fontSize: 14 }}>apartment</span>
          <span>{listingsInView.toLocaleString()} listings in view</span>
          {(drawFinished || radiusMode) && (
            <button onClick={cancelDraw}
              className="ml-1 flex items-center gap-1 text-red-500 hover:text-red-600 transition text-[10px] font-bold"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 11 }}>close</span>
              Clear area
            </button>
          )}
        </div>
        {drawFinished && (
          <div className="flex items-center gap-2">
            <span className="text-gray-400 font-medium">+</span>
            <input type="range" min={0} max={500} step={50} value={bufferM}
              onChange={e => setBufferM(+e.target.value)}
              className="w-28" style={{ accentColor: '#2563EB', cursor: 'pointer' }} />
            <span className="text-primary font-bold w-12">{bufferM > 0 ? `${bufferM} m` : '0 m'}</span>
          </div>
        )}
        {radiusMode && (
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 13 }}>radio_button_unchecked</span>
            <input type="range" min={0.5} max={10} step={0.5} value={radiusKm}
              onChange={e => setRadiusKm(+e.target.value)}
              className="w-24" style={{ accentColor: '#2563EB', cursor: 'pointer' }} />
            <span className="text-primary font-bold w-14">{radiusKm} km</span>
          </div>
        )}
      </div>

      {/* Control toolbar — bottom right */}
      <div className="absolute bottom-8 right-4 z-10 flex flex-col gap-2">
        <CtrlBtn icon="commute" title="Commute search" active={panel === 'commute'} onClick={() => togglePanel('commute')} />
        <CtrlBtn icon="pin_drop" title="Points of interest" active={panel === 'poi'} onClick={() => togglePanel('poi')} />
        <CtrlBtn icon="layers" title="Map overlays" active={panel === 'overlay'} onClick={() => togglePanel('overlay')} />
        <CtrlBtn icon="draw" title={drawMode ? 'Cancel draw' : 'Draw search area'} active={drawMode} onClick={toggleDraw} />
        <CtrlBtn icon={satellite ? 'map' : 'satellite_alt'} title={satellite ? 'Show street map' : 'Show satellite'} active={satellite} onClick={toggleSatellite} />
        <CtrlBtn icon="my_location" title={radiusMode ? 'Cancel radius search' : 'Radius search'} active={radiusMode} onClick={toggleRadius} />
        <div className="w-10 h-px bg-gray-200 dark:bg-gray-700" />
        <CtrlBtn icon="location_searching" title="My location" onClick={locate} />
        <CtrlBtn icon="add" title="Zoom in" onClick={zoomIn} />
        <CtrlBtn icon="remove" title="Zoom out" onClick={zoomOut} />
        <CtrlBtn icon="explore" title="Reset north" onClick={resetNorth} />
        <CtrlBtn icon="fullscreen" title="Fullscreen" onClick={toggleFullscreen} />
        {setView && (
          <div className="flex bg-white dark:bg-surface-dark rounded-lg shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 mt-2">
            {[
              { v: 'list',  icon: 'view_list', title: 'List Only' },
              { v: 'split', icon: 'view_sidebar', title: 'Split View' },
              { v: 'map',   icon: 'map', title: 'Map Only' },
            ].map(({ v, icon, title }) => (
              <button key={v} onClick={() => setView(v)} title={title}
                className={`w-10 h-10 flex items-center justify-center transition ${
                  view === v ? 'bg-primary text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Slide-in panels — anchored above the toolbar */}
      {panel && (
        <div className="absolute bottom-8 right-16 z-20">
          {panel === 'poi' && <PoiPanel onClose={() => setPanel(null)} />}
          {panel === 'overlay' && <OverlayPanel onClose={() => setPanel(null)} />}
          {panel === 'commute' && <CommutePanel onClose={() => setPanel(null)} />}
        </div>
      )}
    </>
  );
}
