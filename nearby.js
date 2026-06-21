/* ===== SHARED "WHAT'S NEARBY" — live OSM/Overpass nearest POIs + haversine distances =====
   Engine-agnostic: fetchNearby() returns categorised POIs with computed distances; the
   CALLER renders the list rows and adds map markers in its own map engine (Leaflet,
   MapTiler, …). Used by complex_detail_v1 (Leaflet). property_detail_v1 keeps its own
   older inline copy — could be migrated here later for DRYness.
   Categories: transport · education · shopping · medical · restaurant · bank · park · parking */
window.IMOBIRO_NEARBY = (function () {
  var CATS = {
    transport:  { icon:'directions_bus',  label:'Transport' },
    education:  { icon:'school',           label:'Education' },
    shopping:   { icon:'shopping_cart',    label:'Shopping' },
    medical:    { icon:'local_hospital',   label:'Medical' },
    restaurant: { icon:'restaurant',       label:'Food & drink' },
    bank:       { icon:'account_balance',  label:'Banking' },
    park:       { icon:'park',             label:'Parks' },
    parking:    { icon:'local_parking',    label:'Parking' }
  };

  /* OSM element tags → our category + icon (null = ignore) */
  function classify(el) {
    var t = el.tags || {};
    var a = t.amenity || '', s = t.shop || '', l = t.leisure || '', rw = t.railway || '', st = t.station || '', hw = t.highway || '';
    if (hw === 'bus_stop')                            return { cat:'transport',  icon:'directions_bus' };
    if (rw === 'tram_stop')                           return { cat:'transport',  icon:'tram' };
    if (rw === 'station' || st === 'subway')          return { cat:'transport',  icon:'directions_subway' };
    if (a === 'school' || a === 'kindergarten')       return { cat:'education',  icon:'school' };
    if (a === 'university' || a === 'college')        return { cat:'education',  icon:'school' };
    if (s === 'supermarket' || s === 'convenience')   return { cat:'shopping',   icon:'shopping_cart' };
    if (s === 'mall' || s === 'department_store')     return { cat:'shopping',   icon:'local_mall' };
    if (a === 'hospital' || a === 'clinic' || a === 'doctors') return { cat:'medical', icon:'local_hospital' };
    if (a === 'pharmacy')                             return { cat:'medical',    icon:'local_pharmacy' };
    if (a === 'restaurant' || a === 'fast_food')      return { cat:'restaurant', icon:'restaurant' };
    if (a === 'cafe')                                 return { cat:'restaurant', icon:'local_cafe' };
    if (a === 'bank')                                 return { cat:'bank',       icon:'account_balance' };
    if (a === 'atm')                                  return { cat:'bank',       icon:'local_atm' };
    if (l === 'park' || l === 'garden')               return { cat:'park',       icon:'park' };
    if (a === 'parking')                              return { cat:'parking',    icon:'local_parking' };
    return null;
  }

  /* metres between two lng/lat points */
  function haversine(lat1, lng1, lat2, lng2) {
    var R = 6371000, rl = lat1 * Math.PI / 180;
    var dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(rl) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function walkMin(m) { return Math.max(1, Math.round(m / 80)); }                 // ~4.8 km/h
  function fmtDist(m) { return m < 950 ? (Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1) + ' km'; }
  function fmtFull(m) { return fmtDist(m) + ' · ' + walkMin(m) + ' min'; }        // "280 m · 4 min"

  function buildQuery(lat, lng) {
    var p = lat + ',' + lng;
    return '[out:json][timeout:25];(' +
      'node["highway"="bus_stop"](around:1200,' + p + ');' +
      'node["railway"="tram_stop"](around:1200,' + p + ');' +
      'node["railway"="station"](around:2000,' + p + ');' +
      'node["station"="subway"](around:2000,' + p + ');' +
      'nwr["amenity"~"^(school|kindergarten|university|college)$"](around:1500,' + p + ');' +
      'nwr["shop"~"^(supermarket|convenience|mall|department_store)$"](around:1200,' + p + ');' +
      'node["amenity"~"^(hospital|clinic|doctors|pharmacy)$"](around:1200,' + p + ');' +
      'node["amenity"~"^(restaurant|cafe|fast_food)$"](around:800,' + p + ');' +
      'node["amenity"~"^(bank|atm)$"](around:1200,' + p + ');' +
      'nwr["leisure"~"^(park|garden)$"](around:1500,' + p + ');' +
      'nwr["amenity"="parking"](around:1000,' + p + ');' +
      ');out center 500;';
  }

  /* fetch → cb(array | null). Each item: {cat, icon, name, lat, lng, distVal(m), dist} */
  function fetchNearby(lat, lng, cb) {
    if (lat == null || lng == null) { cb(null); return; }
    var ctrl, to;
    try { ctrl = new AbortController(); to = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 12000); } catch (e) {}
    fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(buildQuery(lat, lng)),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (to) clearTimeout(to);
        var fallbackNames = { transport:'Public transport', education:'School', shopping:'Shop', medical:'Medical', restaurant:'Restaurant', bank:'Bank', park:'Park', parking:'Parking' };
        var out = [];
        (data.elements || []).forEach(function (el) {
          var info = classify(el); if (!info) return;
          var la = el.type === 'node' ? el.lat : (el.center && el.center.lat);
          var ln = el.type === 'node' ? el.lon : (el.center && el.center.lon);
          if (la == null || ln == null) return;
          var m = haversine(lat, lng, la, ln);
          out.push({ cat: info.cat, icon: info.icon, name: (el.tags && el.tags.name) || fallbackNames[info.cat] || info.cat,
                     lat: la, lng: ln, distVal: m, dist: fmtFull(m) });
        });
        out.sort(function (a, b) { return a.distVal - b.distVal; });
        cb(out.length ? out : null);
      })
      .catch(function () { if (to) clearTimeout(to); cb(null); });
  }

  /* nearest single POI per category (order-independent), sorted by distance, capped at `max` */
  function nearestPerCat(list, max) {
    var best = {};
    (list || []).forEach(function (p) { if (!best[p.cat] || p.distVal < best[p.cat].distVal) best[p.cat] = p; });
    var picks = Object.keys(best).map(function (k) { return best[k]; });
    picks.sort(function (a, b) { return a.distVal - b.distVal; });
    return max ? picks.slice(0, max) : picks;
  }

  return { CATS: CATS, classify: classify, haversine: haversine, walkMin: walkMin,
           fmtDist: fmtDist, fmtFull: fmtFull, fetchNearby: fetchNearby, nearestPerCat: nearestPerCat };
})();
