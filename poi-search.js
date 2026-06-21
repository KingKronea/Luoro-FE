/* ===== POI LAYERS + PROXIMITY-TO-CUSTOM-POI SEARCH (search page) ===== */
var _poiMarkers=[], _poiActiveCats={}, _poiAnchor=null;
function addPoiMarkers(map){
  if(!map || typeof maptilersdk==='undefined' || _poiMarkers.length) return;
  var cats=window.IMOBIRO_POI_CATS||{};
  (window.IMOBIRO_POIS||[]).forEach(function(poi){
    var m=cats[poi.cat]||{icon:'place',color:'#6b7280'};
    var el=document.createElement('div');
    el.style.cssText='width:24px;height:24px;border-radius:50%;background:'+m.color+';border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);display:none;align-items:center;justify-content:center;cursor:pointer';
    el.innerHTML='<span class="material-symbols-outlined" style="font-size:14px;color:#fff;line-height:1">'+m.icon+'</span>';
    el.title=poi.name;
    var popup=new maptilersdk.Popup({offset:15,closeButton:false,className:'property-popup'}).setHTML(
      '<div style="font-family:Inter,sans-serif;font-size:12px;min-width:150px;padding:2px"><div style="font-weight:700;margin-bottom:1px">'+poi.name+'</div>'+
      '<div style="font-size:10px;color:#6b7280;margin-bottom:7px;text-transform:capitalize">'+(m.label||poi.cat)+'</div>'+
      '<button onclick="searchNearPoi(\''+poi.id+'\')" style="background:#2563EB;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:11px;font-weight:600;cursor:pointer;width:100%">Search near here →</button></div>');
    var mk=new maptilersdk.Marker({element:el,anchor:'center'}).setLngLat([poi.lng,poi.lat]).setPopup(popup);
    _poiMarkers.push({id:poi.id,cat:poi.cat,el:el,marker:mk,poi:poi,_added:false});
  });
}
function _poiRefreshVisibility(){
  _poiMarkers.forEach(function(o){
    if(_poiActiveCats[o.cat]){ if(!o._added && window._map){ o.marker.addTo(window._map); o._added=true; } o.el.style.display='flex'; }
    else o.el.style.display='none';
  });
}
function togglePoiCat(cat,btn){
  if(window._map && _poiMarkers.length===0) addPoiMarkers(window._map);
  _poiActiveCats[cat]=!_poiActiveCats[cat];
  _poiRefreshVisibility();
  if(btn) btn.classList.toggle('poi-chip-on',!!_poiActiveCats[cat]);
}
function searchNearPoi(id){
  var o=_poiMarkers.find(function(x){return x.id===id;}); if(!o) return;
  _radiusFilter={ center:[o.poi.lng,o.poi.lat], km:_radiusKm };
  _poiAnchor=o.poi;
  try{ _drawRadiusCircle(); _applyRadiusRender(); _showRadiusPanel(); }catch(e){}
  var hint=document.getElementById('radius-hint'); if(hint) hint.textContent='Near '+o.poi.name+' · within';
  try{ if(window._map) window._map.flyTo({center:[o.poi.lng,o.poi.lat], zoom:Math.max(window._map.getZoom(),13)}); }catch(e){}
  try{ o.marker.togglePopup(); }catch(e){}
}
function togglePoiPanel(){
  var p=document.getElementById('poi-panel'); if(!p){ _buildPoiPanel(); p=document.getElementById('poi-panel'); }
  var show=(p.style.display==='none'||!p.style.display);
  p.style.display=show?'block':'none';
  var btn=document.getElementById('poi-btn'); if(btn) btn.classList.toggle('text-primary',show);
}
function _buildPoiPanel(){
  var cats=window.IMOBIRO_POI_CATS||{};
  var chips=Object.keys(cats).map(function(k){ var m=cats[k]; return '<button onclick="togglePoiCat(\''+k+'\',this)" class="poi-chip" style="--c:'+m.color+'"><span class="material-symbols-outlined" style="font-size:14px">'+m.icon+'</span>'+m.label+'</button>'; }).join('');
  var p=document.createElement('div'); p.id='poi-panel';
  p.className='absolute z-30 bg-white dark:bg-surface-dark rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 p-3 w-64';
  p.style.bottom='32px'; p.style.right='64px';
  p.innerHTML='<div class="flex items-center justify-between mb-2"><span class="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1"><span class="material-symbols-outlined text-primary text-base">pin_drop</span>Points of interest</span>'+
    '<button onclick="togglePoiPanel()" class="text-gray-400 hover:text-red-500" title="Close"><span class="material-symbols-outlined text-base">close</span></button></div>'+
    '<div class="flex flex-wrap gap-1.5" id="poi-chips">'+chips+'</div>'+
    '<p class="text-[11px] text-gray-400 dark:text-gray-500 mt-2.5 leading-relaxed">Toggle layers, then tap any pin → <b class="text-gray-600 dark:text-gray-300">Search near here</b> to find listings within a radius of it.</p>';
  var mapWrap=document.getElementById('map-controls')?document.getElementById('map-controls').parentElement:document.body;
  mapWrap.appendChild(p);
}
// reset POI anchor when radius is cleared
(function(){ function go(){ var _oc=window.clearRadius; window.clearRadius=function(){ _poiAnchor=null; if(typeof _oc==='function') return _oc.apply(this,arguments); }; } if(document.readyState==='complete') go(); else window.addEventListener('load',go); })();


/* ===== COMMUTE CALCULATOR (search page) ===== */
var _commuteFilter=null, _commuteMode='drive', _commuteMins=20, _commuteDest=null, _commuteClickMode=false, _commutePeak='offpeak';
// EFFECTIVE straight-line km/h. A straight-line radius is optimistic (real A→B follows roads, not a flat line),
// so these bake in a generous road-detour factor (~1.5x drive, ~1.35x bike/walk) ON TOP of RO city traffic —
// i.e. the reachable radius is deliberately smaller than naive distance/speed. Drive ~halves at rush hour.
// e.g. 10 km straight ≈ 38 min off-peak / ≈ 67 min rush drive; ~55 min bike; ~2.5 h walk.
var _COMMUTE_SPEED={ offpeak:{drive:16,bike:11,walk:4}, rush:{drive:9,bike:10,walk:4} };
function toggleCommutePanel(){
  var p=document.getElementById('commute-panel'); if(!p){ _buildCommutePanel(); p=document.getElementById('commute-panel'); }
  var show=(p.style.display==='none'||!p.style.display); p.style.display=show?'block':'none';
  if(show && typeof _hideRadiusPanel==='function') _hideRadiusPanel();
  var btn=document.getElementById('commute-btn'); if(btn) btn.classList.toggle('text-primary',show);
}
function _buildCommutePanel(){
  var modes=['drive','bike','walk'], ic={drive:'directions_car',bike:'directions_bike',walk:'directions_walk'};
  var p=document.createElement('div'); p.id='commute-panel';
  p.className='absolute z-30 bg-white dark:bg-surface-dark rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 p-3 w-72';
  p.style.bottom='32px'; p.style.left='16px';
  p.innerHTML=
   '<div class="flex items-center justify-between mb-2"><span class="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1"><span class="material-symbols-outlined text-primary text-base">commute</span>Commute search</span>'+
   '<button onclick="toggleCommutePanel()" class="text-gray-400 hover:text-red-500"><span class="material-symbols-outlined text-base">close</span></button></div>'+
   '<div class="flex gap-1.5 mb-2"><input id="commute-addr" type="text" placeholder="Destination (work, school…)" onkeydown="if(event.key===\'Enter\')geocodeCommute()" class="flex-1 text-xs h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-black px-2 text-gray-900 dark:text-white"/>'+
   '<button onclick="geocodeCommute()" class="shrink-0 text-xs font-bold bg-primary text-white rounded-lg px-2.5">Find</button></div>'+
   '<button onclick="enterCommuteClick()" class="text-[11px] font-semibold text-primary flex items-center gap-1 mb-2.5"><span class="material-symbols-outlined" style="font-size:14px">ads_click</span>…or click the map to set destination</button>'+
   '<div class="flex gap-1 mb-2" id="commute-modes">'+
     modes.map(function(m){ return '<button onclick="setCommuteMode(\''+m+'\')" data-cm="'+m+'" class="commute-mode flex-1 flex items-center justify-center gap-1 text-[11px] font-semibold py-1.5 rounded-lg border '+(m==='drive'?'border-primary text-primary bg-primary/10':'border-gray-200 dark:border-gray-700 text-gray-500')+'"><span class="material-symbols-outlined" style="font-size:15px">'+ic[m]+'</span>'+m.charAt(0).toUpperCase()+m.slice(1)+'</button>'; }).join('')+
   '</div>'+
   '<div class="flex gap-1 mb-2" id="commute-peak">'+
     [['offpeak','Off-peak','schedule'],['rush','Rush hour','traffic']].map(function(x){ return '<button onclick="setCommutePeak(\''+x[0]+'\')" data-pk="'+x[0]+'" class="commute-peak-btn flex-1 flex items-center justify-center gap-1 text-[11px] font-semibold py-1.5 rounded-lg border '+(x[0]==='offpeak'?'border-primary text-primary bg-primary/10':'border-gray-200 dark:border-gray-700 text-gray-500')+'"><span class="material-symbols-outlined" style="font-size:14px">'+x[2]+'</span>'+x[1]+'</button>'; }).join('')+
   '</div>'+
   '<div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 mb-1"><span>Max travel time</span><span class="font-bold text-primary" id="commute-min-label">'+_commuteMins+' min</span></div>'+
   '<input type="range" min="5" max="60" step="5" value="'+_commuteMins+'" oninput="setCommuteMins(this.value)" class="w-full" style="accent-color:#2563EB"/>'+
   '<p class="text-[10px] text-gray-400 dark:text-gray-600 mt-1.5 leading-snug">Approximate — allows for real road routes (not straight-line) &amp; typical RO traffic.</p>'+
   '<div class="text-[11px] mt-1.5 text-gray-500 dark:text-gray-400 flex items-center justify-between"><span id="commute-count">Set a destination to start.</span><button onclick="clearCommute()" class="text-gray-400 hover:text-red-500 font-semibold">Clear</button></div>';
  var mapWrap=document.getElementById('map-controls')?document.getElementById('map-controls').parentElement:document.body;
  mapWrap.appendChild(p);
}
function setCommuteMode(m){ _commuteMode=m; document.querySelectorAll('#commute-modes .commute-mode').forEach(function(b){ var on=b.getAttribute('data-cm')===m; b.classList.toggle('border-primary',on); b.classList.toggle('text-primary',on); b.classList.toggle('bg-primary/10',on); b.classList.toggle('text-gray-500',!on); }); applyCommute(); }
function setCommuteMins(v){ _commuteMins=parseInt(v)||20; var l=document.getElementById('commute-min-label'); if(l)l.textContent=_commuteMins+' min'; applyCommute(); }
function enterCommuteClick(){ _commuteClickMode=true; if(window._map) window._map.getCanvas().style.cursor='crosshair'; if(typeof showDrawToast==='function') showDrawToast('Click the map to set your commute destination'); }
function _onCommuteMapClick(e){ if(!_commuteClickMode) return; _commuteClickMode=false; if(window._map) window._map.getCanvas().style.cursor=''; setCommuteDest(e.lngLat.lng, e.lngLat.lat, 'Pinned destination'); }
function geocodeCommute(){
  var q=((document.getElementById('commute-addr')||{}).value||'').trim(); if(!q) return;
  var key=localStorage.getItem('imobiro_maptiler_key')||'', cc=document.getElementById('commute-count');
  if(!key||key==='YOUR_MAPTILER_API_KEY_HERE'){ if(cc)cc.textContent='Add a MapTiler key to geocode, or click the map.'; return; }
  fetch('https://api.maptiler.com/geocoding/'+encodeURIComponent(q)+'.json?key='+encodeURIComponent(key)+'&country=ro&limit=1').then(function(r){return r.json();}).then(function(d){ if(d&&d.features&&d.features.length){ var c=d.features[0].center; setCommuteDest(c[0],c[1], d.features[0].place_name||q); } else if(cc){ cc.textContent='Address not found — click the map instead.'; } }).catch(function(){ if(cc)cc.textContent='Geocoder unreachable — click the map.'; });
}
function setCommuteDest(lng,lat,label){ _commuteDest={lng:lng,lat:lat,label:label||'Destination'}; if(window._map){ try{ window._map.flyTo({center:[lng,lat], zoom:Math.max(window._map.getZoom(),12)}); }catch(e){} } applyCommute(); }
function setCommutePeak(p){ _commutePeak=p; document.querySelectorAll('#commute-peak .commute-peak-btn').forEach(function(b){ var on=b.getAttribute('data-pk')===p; b.classList.toggle('border-primary',on); b.classList.toggle('text-primary',on); b.classList.toggle('bg-primary/10',on); b.classList.toggle('text-gray-500',!on); }); applyCommute(); }
function _commuteKm(){ var t=(_COMMUTE_SPEED[_commutePeak]||_COMMUTE_SPEED.offpeak); return (_commuteMins/60)*(t[_commuteMode]||19); }
function applyCommute(){
  if(!_commuteDest) return;
  _commuteFilter={ center:[_commuteDest.lng,_commuteDest.lat], km:_commuteKm() };
  _drawCommuteCircle();
  try{ renderCards(); renderMarkers(); if(typeof rebuildClusters==='function') rebuildClusters(); }catch(e){}
  var c=document.getElementById('commute-count');
  if(c){ var n=PROPERTIES.filter(propPassesFilters).length; c.innerHTML='<b class="text-gray-700 dark:text-gray-200">'+n+'</b> within '+_commuteMins+' min '+_commuteMode+' ('+(_commutePeak==='rush'?'rush':'off-peak')+') of <b class="text-gray-700 dark:text-gray-200">'+(_commuteDest.label.length>20?_commuteDest.label.slice(0,20)+'…':_commuteDest.label)+'</b>'; }
}
function _drawCommuteCircle(){
  if(!window._map || !_commuteFilter || typeof turf==='undefined') return;
  var circle=turf.circle(_commuteFilter.center,_commuteFilter.km,{steps:64,units:'kilometers'});
  if(window._map.getSource('commute-circle')) window._map.getSource('commute-circle').setData(circle);
  else { window._map.addSource('commute-circle',{type:'geojson',data:circle});
    window._map.addLayer({id:'commute-fill',type:'fill',source:'commute-circle',paint:{'fill-color':'#059669','fill-opacity':0.08}});
    window._map.addLayer({id:'commute-line',type:'line',source:'commute-circle',paint:{'line-color':'#059669','line-width':2,'line-dasharray':[2,1]}}); }
  if(window._map.getSource('commute-center')) window._map.getSource('commute-center').setData({type:'Point',coordinates:_commuteFilter.center});
  else { window._map.addSource('commute-center',{type:'geojson',data:{type:'Point',coordinates:_commuteFilter.center}});
    window._map.addLayer({id:'commute-dot',type:'circle',source:'commute-center',paint:{'circle-radius':6,'circle-color':'#059669','circle-stroke-color':'#fff','circle-stroke-width':2}}); }
}
function clearCommute(){
  _commuteFilter=null; _commuteDest=null;
  if(window._map){ ['commute-fill','commute-line','commute-dot'].forEach(function(l){ if(window._map.getLayer(l))window._map.removeLayer(l); }); ['commute-circle','commute-center'].forEach(function(sx){ if(window._map.getSource(sx))window._map.removeSource(sx); }); }
  try{ renderCards(); renderMarkers(); if(typeof rebuildClusters==='function') rebuildClusters(); }catch(e){}
  var c=document.getElementById('commute-count'); if(c)c.textContent='Set a destination to start.';
}
(function(){ function attach(){ if(window._map && window._map.on){ window._map.on('click', _onCommuteMapClick); window._map.on('styledata', function(){ if(_commuteFilter) try{_drawCommuteCircle();}catch(e){} }); } else setTimeout(attach,400); } attach(); })();
