/* ===== MAP OVERLAYS: €/m² price heat map (search page) =====
   Toggled from the "layers" button in #map-controls (opens #overlay-panel).
   A uniform grid is laid over the current viewport (pixel space), each cell's €/m² is
   inverse-distance-weighted from nearby listings of the CURRENT Buy/Rent mode, and the
   grid is fed to a MapLibre heatmap. A uniform grid ⇒ density tracks the weight (price),
   so colour ≈ price, not listing density. Palette: green→amber→red.
   The layer is re-added after a base/theme setStyle() via a styledata listener, and the
   grid is rebuilt on moveend/zoomend and when the Buy/Rent mode flips.                    */

var _heatOn = false, _heatStops = null, _ovHeatTimer = null;

/* listings of the currently-selected transaction mode that carry a €/m² + coords */
function _ovAnchors(){
  var arr = (typeof PROPERTIES !== 'undefined' && PROPERTIES) || [];
  var want = (typeof currentMode !== 'undefined' && currentMode === 'rent') ? 'rent' : 'sale';
  return arr.filter(function(p){ return p && p.mode === want && p.lat != null && p.lng != null && p.pricePerSqm > 0; });
}
function _ovPct(sorted, q){
  if(!sorted.length) return 0;
  var i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return lo === hi ? sorted[lo] : sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}
/* inverse-distance-weighted €/m² (power 2) from anchors within maxKm; null if none near */
function _ovIdw(lng, lat, anchors, maxKm){
  var num = 0, den = 0, maxD2 = maxKm * maxKm, got = false, cosL = Math.cos(lat * Math.PI / 180);
  for(var i = 0; i < anchors.length; i++){
    var a = anchors[i];
    var dx = (a.lng - lng) * 111.32 * cosL, dy = (a.lat - lat) * 110.57, d2 = dx * dx + dy * dy;
    if(d2 > maxD2) continue;
    got = true;
    if(d2 < 1e-5) return a.pricePerSqm;        // sitting on a listing
    var w = 1 / d2;
    num += w * a.pricePerSqm; den += w;
  }
  return got ? num / den : null;
}
/* build the heat grid as GeoJSON points {t: normalised price 0..1} over the viewport */
function _ovHeatData(){
  if(!window._map) return { type:'FeatureCollection', features:[] };
  var anchors = _ovAnchors();
  if(!anchors.length){ _heatStops = null; return { type:'FeatureCollection', features:[] }; }
  var vals = anchors.map(function(a){ return a.pricePerSqm; }).sort(function(x,y){ return x - y; });
  var lo = _ovPct(vals, 0.05), hi = _ovPct(vals, 0.95); if(hi <= lo) hi = lo + 1;   // robust min/max
  _heatStops = { min: Math.round(lo), max: Math.round(hi), rent: (typeof currentMode !== 'undefined' && currentMode === 'rent') };
  var cv = window._map.getCanvas(), W = cv.clientWidth || cv.width || 800, H = cv.clientHeight || cv.height || 600;
  var step = 26, feats = [];
  for(var x = step / 2; x < W; x += step){
    for(var y = step / 2; y < H; y += step){
      var ll; try { ll = window._map.unproject([x, y]); } catch(e){ continue; }
      var v = _ovIdw(ll.lng, ll.lat, anchors, 3.0);
      if(v == null) continue;                                  // no data near → leave blank
      var t = (v - lo) / (hi - lo); if(t < 0) t = 0; if(t > 1) t = 1;
      feats.push({ type:'Feature', geometry:{ type:'Point', coordinates:[ll.lng, ll.lat] }, properties:{ t: t } });
    }
  }
  return { type:'FeatureCollection', features: feats };
}
/* id of the first symbol (label) layer — overlays go beneath labels so streets stay readable */
function _ovBeforeSymbol(){
  try { var ls = window._map.getStyle().layers || []; for(var i = 0; i < ls.length; i++){ if(ls[i].type === 'symbol') return ls[i].id; } } catch(e){}
  return undefined;
}
function _ovRenderHeat(){
  if(!window._map || !_heatOn) return;
  var data = _ovHeatData();
  if(window._map.getSource('pm2-heat')) window._map.getSource('pm2-heat').setData(data);
  else {
    window._map.addSource('pm2-heat', { type:'geojson', data: data });
    window._map.addLayer({
      id:'pm2-heat', type:'heatmap', source:'pm2-heat', maxzoom: 22,
      paint:{
        // expensive cells weigh more, but even the cheapest still register (0.12)
        'heatmap-weight':    ['interpolate', ['linear'], ['get','t'], 0, 0.12, 1, 1],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 8, 0.7, 12, 0.85, 16, 1.0],
        'heatmap-radius':    34,                       // > 26px grid step ⇒ kernels blend into a smooth surface
        // a price field is an overview tool — fade it out as the user zooms in to inspect individual listings
        'heatmap-opacity':   ['interpolate', ['linear'], ['zoom'], 10, 0.6, 13, 0.55, 15, 0.3, 16.5, 0.1],
        'heatmap-color':     ['interpolate', ['linear'], ['heatmap-density'],
                                0,    'rgba(5,150,105,0)',   // transparent (green-tinted) where no data
                                0.1,  '#059669',             // lower  €/m²
                                0.35, '#059669',
                                0.6,  '#d97706',             // mid
                                0.85, '#dc2626',             // higher €/m²
                                1,    '#dc2626']
      }
    }, _ovBeforeSymbol());
  }
  _ovLegend();
}
function _ovRemoveHeat(){
  if(window._map){
    if(window._map.getLayer('pm2-heat'))  window._map.removeLayer('pm2-heat');
    if(window._map.getSource('pm2-heat')) window._map.removeSource('pm2-heat');
  }
  _ovLegend();
}

/* ---- toggle ---- */
function toggleHeat(){
  _heatOn = !_heatOn;
  if(_heatOn) _ovRenderHeat(); else _ovRemoveHeat();
  _ovSyncPanel();
}

/* ---- panel ---- */
function toggleOverlayPanel(){
  var p = document.getElementById('overlay-panel'); if(!p){ _ovBuildPanel(); p = document.getElementById('overlay-panel'); }
  var show = (p.style.display === 'none' || !p.style.display);
  p.style.display = show ? 'block' : 'none';
  var b = document.getElementById('overlay-btn'); if(b) b.classList.toggle('text-primary', show);
  if(show) _ovSyncPanel();
}
function _ovBuildPanel(){
  var p = document.createElement('div'); p.id = 'overlay-panel';
  p.className = 'absolute z-30 bg-white dark:bg-surface-dark rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 p-3 w-64';
  p.style.bottom = '32px'; p.style.right = '64px';
  p.innerHTML =
    '<div class="flex items-center justify-between mb-2.5"><span class="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1"><span class="material-symbols-outlined text-primary text-base">layers</span>Map overlays</span>' +
      '<button onclick="toggleOverlayPanel()" class="text-gray-400 hover:text-red-500" title="Close"><span class="material-symbols-outlined text-base">close</span></button></div>' +
    '<button id="ov-heat-row" onclick="toggleHeat()" class="ov-row w-full flex items-center gap-2 mb-1.5 px-2.5 py-2 rounded-lg border transition text-left">' +
      '<span class="material-symbols-outlined text-base">whatshot</span>' +
      '<span class="flex-1"><span class="block text-xs font-semibold leading-tight">€/m² heat map</span><span class="block text-[10px] text-gray-400 dark:text-gray-500">Price intensity by area</span></span>' +
      '<span class="ov-dot material-symbols-outlined" style="font-size:22px"></span>' +
    '</button>' +
    '<div id="ov-legend" class="mt-2.5" style="display:none"></div>';
  var w = document.getElementById('map-controls') ? document.getElementById('map-controls').parentElement : document.body;
  w.appendChild(p);
  _ovSyncPanel();
}
function _ovSyncRow(id, on){
  var b = document.getElementById(id); if(!b) return;
  ['border-primary','text-primary','bg-primary/10'].forEach(function(c){ b.classList.toggle(c, on); });
  ['border-gray-200','dark:border-gray-700','text-gray-500','dark:text-gray-400'].forEach(function(c){ b.classList.toggle(c, !on); });
  var dot = b.querySelector('.ov-dot'); if(dot) dot.textContent = on ? 'toggle_on' : 'toggle_off';
}
function _ovSyncPanel(){ _ovSyncRow('ov-heat-row', _heatOn); _ovLegend(); }
function _ovLegend(){
  var L = document.getElementById('ov-legend'); if(!L) return;
  if(!_heatOn || !_heatStops){ L.style.display = 'none'; L.innerHTML = ''; return; }
  L.style.display = 'block';
  var unit = _heatStops.rent ? '€/m²/mo' : '€/m²';
  L.innerHTML =
    '<div class="text-[10px] font-semibold text-gray-500 dark:text-gray-400 mb-1 flex items-center justify-between"><span>Lower</span><span>' + unit + '</span><span>Higher</span></div>' +
    '<div class="flex h-2.5 rounded-full overflow-hidden"><span style="flex:1;background:#059669"></span><span style="flex:1;background:#d97706"></span><span style="flex:1;background:#dc2626"></span></div>' +
    '<div class="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mt-0.5"><span>€' + _heatStops.min.toLocaleString() + '</span><span>€' + _heatStops.max.toLocaleString() + '</span></div>';
}

/* ---- wiring: rebuild on move/zoom, survive setStyle, refresh on Buy/Rent flip ---- */
function _ovDebouncedHeat(){ clearTimeout(_ovHeatTimer); _ovHeatTimer = setTimeout(function(){ if(_heatOn) _ovRenderHeat(); }, 180); }
window.refreshPriceHeat = function(){ if(_heatOn) _ovRenderHeat(); };
(function(){
  function attach(){
    if(window._map && window._map.on){
      window._map.on('moveend', _ovDebouncedHeat);
      window._map.on('zoomend', _ovDebouncedHeat);
      // a base/theme setStyle() wipes custom sources+layers — re-add when they go missing
      window._map.on('styledata', function(){
        if(_heatOn && !window._map.getSource('pm2-heat')) _ovRenderHeat();
      });
    } else setTimeout(attach, 400);
  }
  attach();
  // refresh the price field when the user flips Buy ⇄ Rent (switchMode defined later in page)
  function wrapMode(){
    if(typeof window.switchMode === 'function' && !window.switchMode._ovWrapped){
      var orig = window.switchMode;
      window.switchMode = function(){ var r = orig.apply(this, arguments); try { if(_heatOn) _ovDebouncedHeat(); } catch(e){} return r; };
      window.switchMode._ovWrapped = true;
    }
  }
  if(document.readyState === 'complete') wrapMode(); else window.addEventListener('load', wrapMode);
})();
