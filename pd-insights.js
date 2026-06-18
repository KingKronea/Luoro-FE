/* ============================================================
 * pd-insights.js — Market insights for the property detail page.
 * Listens for the `pd:ready` event (dispatched by pd-populate.js)
 * and fills, all from the shared IMOBIRO mock DB:
 *   • Price/m² vs. neighbourhood median indicator
 *   • Comparable listings mini-report ("N comparables, €X–€Y")
 *   • Seller/agent history (listings, avg days, rating)
 *   • Schematic floor plan (generated from rooms + surface)
 *   • Records the view into Recently-Viewed (localStorage)
 * ============================================================ */
(function (global) {
  "use strict";
  function T(k,fb){ if(!window.t) return fb; var v=window.t(k); return v===k?fb:v; }
  var TODAY = new Date('2026-06-12');
  function eur(n) { return '€' + Math.round(n).toLocaleString('en-US'); }
  function ppsqm(p) {
    if (p.pricePerSqm) return p.pricePerSqm;
    var price = p.priceNum || p.price || 0, area = p.surfaceNum || p.area || 0;
    return area > 0 ? Math.round(price / area) : 0;
  }
  function median(arr) {
    if (!arr.length) return 0;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
  }

  // ── Recently viewed (shared key across pages) ─────────────────────
  var RV_KEY = 'imobiro_recently_viewed';
  function recordView(p) {
    try {
      var list = JSON.parse(localStorage.getItem(RV_KEY) || '[]');
      list = list.filter(function (x) { return x.id !== p.id; });
      list.unshift({ id: p.id, title: p.title, price: p.priceStr || eur(p.priceNum || p.price),
        photo: p.photo, address: p.address, ts: Date.now() });
      list = list.slice(0, 12);
      localStorage.setItem(RV_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function run(p) {
    if (!p || !global.IMOBIRO) return;
    var IM = global.IMOBIRO;
    var all = IM.properties || [];
    recordView(p);

    // ── 1. Price/m² vs neighbourhood median ─────────────────────────
    var mine = ppsqm(p);
    var peersN = all.filter(function (x) { return x.id !== p.id && x.neighborhood === p.neighborhood && x.mode === p.mode && x.type === p.type; });
    var peersC = all.filter(function (x) { return x.id !== p.id && x.city === p.city && x.mode === p.mode && x.type === p.type; });
    var basis = peersN.length >= 3 ? peersN : peersC;
    var areaLabel = peersN.length >= 3 ? (p.neighborhood || p.city) : (p.city || 'the area');
    var med = median(basis.map(ppsqm).filter(function (v) { return v > 0; }));
    var insights = document.getElementById('pd-insights');
    if (insights && mine > 0 && med > 0) {
      var diff = Math.round((mine - med) / med * 100);
      var areaEl = document.getElementById('pdi-area'); if (areaEl) areaEl.textContent = areaLabel;
      setText('pdi-this', eur(mine) + '/m²');
      setText('pdi-median', eur(med) + '/m²');
      var verdict = document.getElementById('pdi-verdict');
      var bar = document.getElementById('pdi-bar');
      // bar: center = median; clamp ±50%
      var pct = Math.max(-50, Math.min(50, diff));
      if (bar) {
        if (pct >= 0) { bar.style.left = '50%'; bar.style.width = (pct) + '%'; bar.style.background = diff > 8 ? '#dc2626' : '#2563EB'; }
        else { bar.style.left = (50 + pct) + '%'; bar.style.width = (-pct) + '%'; bar.style.background = '#059669'; }
      }
      if (verdict) {
        if (diff > 4) { verdict.textContent = '+' + diff + '% ' + T('pd.vsArea','vs area'); verdict.style.background = 'rgba(239,68,68,0.1)'; verdict.style.color = '#dc2626'; }
        else if (diff < -4) { verdict.textContent = diff + '% ' + T('pd.vsArea','vs area'); verdict.style.background = 'rgba(16,185,129,0.1)'; verdict.style.color = '#059669'; }
        else { verdict.textContent = T('pd.atMarket','At market'); verdict.style.background = 'rgba(37,99,235,0.1)'; verdict.style.color = '#2563EB'; }
      }

      // ── 2. Comparables ────────────────────────────────────────────
      var comps = basis.slice().sort(function (a, b) {
        return Math.abs((a.surfaceNum || a.area) - (p.surfaceNum || p.area)) - Math.abs((b.surfaceNum || b.area) - (p.surfaceNum || p.area));
      }).slice(0, 4);
      if (comps.length) {
        var prices = comps.map(function (c) { return c.priceNum || c.price; });
        setText('pdi-comp-title', comps.length + ' ' + (p.mode === 'rent' ? T('pd.comparableRentals','comparable rentals') : T('pd.comparableListingsLc','comparable listings')) + ' · ' + eur(Math.min.apply(null, prices)) + '–' + eur(Math.max.apply(null, prices)));
        var link = document.getElementById('pdi-comp-link');
        if (link) link.href = 'search_page_v100.html?type=' + p.type + '&mode=' + (p.mode === 'rent' ? 'rent' : 'buy');
        var box = document.getElementById('pdi-comparables');
        if (box) box.innerHTML = comps.map(function (c) {
          var cps = ppsqm(c);
          var rel = cps && mine ? Math.round((cps - mine) / mine * 100) : 0;
          var relHtml = rel === 0 ? '' : '<span class="text-[11px] font-semibold ' + (rel > 0 ? 'text-red-500' : 'text-green-600 dark:text-green-400') + '">' + (rel > 0 ? '+' : '') + rel + '%/m²</span>';
          return '<a href="property_detail_v1.html?id=' + c.id + '" class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-black transition">' +
            '<div class="w-12 h-10 rounded-md bg-cover bg-center shrink-0" style="background-image:url(' + JSON.stringify(c.photo || '') + ')"></div>' +
            '<div class="min-w-0 flex-1"><div class="text-sm font-semibold text-gray-900 dark:text-white truncate">' + (c.title || '') + '</div>' +
            '<div class="text-[11px] text-gray-500 dark:text-gray-400 truncate">' + (c.surfaceStr || (c.area + ' m²')) + ' · ' + eur(cps) + '/m²</div></div>' +
            '<div class="text-right shrink-0"><div class="text-sm font-bold text-primary">' + (c.priceStr || eur(c.priceNum)) + '</div>' + relHtml + '</div></a>';
        }).join('');
      }
      insights.style.display = '';
    }

    // ── 3. Seller / agent history ───────────────────────────────────
    var agent = IM.agentById ? IM.agentById(p.agentId) : null;
    var sellerWrap = document.getElementById('pdi-seller');
    if (sellerWrap) {
      var agentListings = IM.listingsByAgent ? IM.listingsByAgent(p.agentId) : [];
      var count = agentListings.length || (agent && agent.listingsCount) || 1;
      // avg days on market across the agent's listings (deterministic from listedDate)
      var domVals = agentListings.map(function (x) { return Math.max(1, Math.round((TODAY - new Date(x.listedDate)) / 86400000)); }).filter(function (v) { return v > 0; });
      var avgDays = domVals.length ? Math.round(domVals.reduce(function (a, b) { return a + b; }, 0) / domVals.length) : 45;
      var rating = agent && agent.rating != null ? agent.rating.toFixed(1) : '4.6';
      setText('pdi-s-listings', count);
      setText('pdi-s-days', avgDays + 'd');
      setText('pdi-s-rating', '★ ' + rating);
      sellerWrap.style.display = '';
    }

    // ── 4. Floor plan (schematic from rooms + area) ─────────────────
    var fp = document.getElementById('pd-floorplan');
    if (fp && p.type !== 'land') {
      drawFloorplan(p);
      var note = document.getElementById('pdi-fp-note');
      if (note) note.textContent = T('pd.fpNoteA','Schematic') + ' ' + (p.rooms || 2) + T('pd.fpNoteB','-room layout (') + (p.surfaceStr || (p.area + ' m²')) + T('pd.fpNoteC','), generated from the listing data. Contact the agent for the official plan.');
      fp.style.display = '';
    }
  }

  function setText(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }

  // ── schematic floor plan generator ─────────────────────────────────
  function drawFloorplan(p) {
    var svg = document.getElementById('pdi-fp-svg'); if (!svg) return;
    var dark = document.documentElement.classList.contains('dark');
    var wall = dark ? '#e5e5e5' : '#111827', fill = dark ? '#1a1a1a' : '#ffffff', txt = dark ? '#9ca3af' : '#6b7280', label = dark ? '#e5e5e5' : '#111827';
    var rooms = Math.max(1, p.rooms || 2), baths = Math.max(1, p.bathrooms || 1);
    var W = 400, H = 300, pad = 10;
    var ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    function rect(x, y, w, h, name, sub) {
      var g = document.createElementNS(ns, 'g');
      var r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
      r.setAttribute('fill', fill); r.setAttribute('stroke', wall); r.setAttribute('stroke-width', '2'); r.setAttribute('rx', '2');
      g.appendChild(r);
      var t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x + w / 2); t.setAttribute('y', y + h / 2 - 2); t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', '11'); t.setAttribute('font-weight', '700'); t.setAttribute('fill', label); t.textContent = name;
      g.appendChild(t);
      if (sub) {
        var s = document.createElementNS(ns, 'text');
        s.setAttribute('x', x + w / 2); s.setAttribute('y', y + h / 2 + 12); s.setAttribute('text-anchor', 'middle');
        s.setAttribute('font-size', '9'); s.setAttribute('fill', txt); s.textContent = sub;
        g.appendChild(s);
      }
      svg.appendChild(g);
    }
    var area = p.surfaceNum || p.area || 60;
    // Living + kitchen across the top
    var topH = H * 0.46;
    rect(pad, pad, W * 0.58 - pad, topH - pad, T('pd.fpLiving','Living'), Math.round(area * 0.34) + ' m²');
    rect(W * 0.58, pad, W - W * 0.58 - pad, topH - pad, T('pd.fpKitchen','Kitchen'), Math.round(area * 0.16) + ' m²');
    // Bedrooms + bath across the bottom
    var bedrooms = Math.max(1, rooms - 1);
    var cols = Math.min(bedrooms + baths, 4);
    var bw = (W - pad * 2) / cols;
    var by = topH + 4, bh = H - by - pad;
    var idx = 0;
    for (var b = 0; b < bedrooms && idx < cols; b++, idx++) {
      rect(pad + idx * bw, by, bw - 4, bh, T('pd.fpBedroom','Bedroom') + (bedrooms > 1 ? ' ' + (b + 1) : ''), Math.round(area * 0.5 / bedrooms) + ' m²');
    }
    for (var ba = 0; ba < baths && idx < cols; ba++, idx++) {
      rect(pad + idx * bw, by, bw - 4, bh, T('pd.fpBath','Bath'), '');
    }
  }

  var _fpBig = false;
  global.pdiToggleFloorplan = function () {
    var wrap = document.getElementById('pdi-fp-wrap'); if (!wrap) return;
    _fpBig = !_fpBig;
    wrap.style.height = _fpBig ? '520px' : '320px';
    setText('pdi-fp-label', _fpBig ? T('pd.shrink','Shrink') : T('pd.enlarge','Enlarge'));
    var ic = document.getElementById('pdi-fp-icon'); if (ic) ic.textContent = _fpBig ? 'close_fullscreen' : 'open_in_full';
  };

  // redraw floor plan on theme toggle
  document.addEventListener('pd:ready', function (e) { run(e.detail); });
  if (global.PD_PROPERTY) run(global.PD_PROPERTY);
  // expose for manual refresh / other pages
  global.IMOBIROInsights = { run: run, recordView: recordView, RV_KEY: RV_KEY };

})(typeof window !== 'undefined' ? window : this);
