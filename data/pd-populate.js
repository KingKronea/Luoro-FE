/* ============================================================
 * pd-populate.js — fills the property detail page from ?id
 * using the shared mock database (data/mock-data.js).
 *
 * HOW TO USE (HTML side — just add attributes, no JS needed):
 *
 *   TEXT:   add  data-pd="<field>"  to any element. Its text is
 *           replaced with that field. Supported fields:
 *             title, priceStr, address, neighborhood, city, county,
 *             area, surface, rooms, bathrooms, floorLabel, yearBuilt,
 *             energyClass, construction, heating, orientation, parking,
 *             balcony, furnishedLabel, pricePerSqmStr,
 *             agentName, agentPhone, agentEmail, agencyName
 *
 *   IMAGE:  add  data-pd-img="0"   (0,1,2…) to an <img> → gets the
 *           Nth photo. OR add  data-pd-gallery  to a container → it
 *           is filled with <img> tags for ALL photos.
 *
 *   SIMILAR: add  data-pd-similar  to a container → filled with up to
 *            4 similar-listing cards (same city) linking by ?id.
 *
 * Anything you don't tag is simply left as-is, so you can convert the
 * page gradually. The map auto-centers on the right property already.
 * ============================================================ */
(function () {
  function T(k,fb){ if(!window.t) return fb; var v=window.t(k); return v===k?fb:v; }
  function qp(name) { return new URLSearchParams(location.search).get(name); }

  function run() {
    if (!window.IMOBIRO) return;
    var id = parseInt(qp('id'), 10);
    var p = IMOBIRO.propertyById(id) || IMOBIRO.properties[0];
    if (!p) return;

    var agent  = IMOBIRO.agentById(p.agentId)   || {};
    var agency = IMOBIRO.agencyById(p.agencyId) || {};

    var derived = {
      priceStr:      p.priceStr,
      surface:       p.surfaceStr,
      floorLabel:    p.type === 'house'
                       ? ('P+' + Math.max(1, (p.totalFloors || 2) - 1))
                       : ((p.floor != null ? p.floor : '-') + '/' + (p.totalFloors || '-')),
      furnishedLabel: p.furnished ? T('pd.furnished','Furnished') : T('pd.unfurnished','Unfurnished'),
      pricePerSqmStr: p.pricePerSqm ? ('€' + p.pricePerSqm.toLocaleString('en-US') + '/m²') : '—',
      modeLabel:      p.mode === 'rent' ? T('pd.forRent','For Rent') : T('pd.forSale','For Sale'),
      photoCountLabel: (p.photos ? p.photos.length : 0) + ' ' + T('pd.photos','Photos'),
      priceMetaLabel: (p.pricePerSqm ? ('€' + p.pricePerSqm.toLocaleString('en-US') + '/m² · ') : '') + p.surfaceStr,
      agentName:  agent.name,  agentPhone: agent.phone, agentEmail: agent.email,
      agentInitials: agent.initials,
      agentRating:  agent.rating != null ? agent.rating.toFixed(1) : '',
      agentReviewsLabel: '(' + (agent.reviews || 0) + ' ' + T('ag.reviewsWord','reviews') + ')',
      agencyName: agency.name
    };
    function val(f) { return derived[f] != null ? derived[f] : p[f]; }

    // --- text fields ---
    document.querySelectorAll('[data-pd]').forEach(function (el) {
      var v = val(el.getAttribute('data-pd'));
      if (v != null) el.textContent = v;
    });

    // --- individual images ---
    document.querySelectorAll('[data-pd-img]').forEach(function (el) {
      var i = parseInt(el.getAttribute('data-pd-img'), 10) || 0;
      var src = p.photos[i % p.photos.length];
      if (el.tagName === 'IMG') el.src = src;
      else el.style.backgroundImage = 'url(' + src + ')';
    });

    // --- full gallery container ---
    var gal = document.querySelector('[data-pd-gallery]');
    if (gal) {
      gal.innerHTML = p.photos.map(function (src, i) {
        return '<img src="' + src + '" alt="Photo ' + (i + 1) + '" class="w-full h-full object-cover"/>';
      }).join('');
    }

    // --- description (generated from this property's facts) ---
    var desc = document.querySelector('[data-pd-desc]');
    if (desc) {
      var _lang = (window.getLang && window.getLang()) || 'ro';
      var _ppm = p.pricePerSqm ? (' (€' + p.pricePerSqm.toLocaleString('en-US') + '/m²)') : '';
      if (_lang === 'ro') {
        var typeWordRo = p.subtype ? p.subtype : (p.type === 'house' ? 'casă' : ('apartament cu ' + p.rooms + ' camere'));
        var agRo = agency.name || 'agenția noastră';
        desc.innerHTML =
          '<p>Acest imobil de tip ' + typeWordRo + ' se află în ' + p.neighborhood + ', ' + p.city +
            ' și oferă ' + p.area + ' m² de spațiu ' + (p.furnished ? 'complet mobilat' : 'nemobilat') +
            ', cu ' + p.rooms + ' camere și ' + p.bathrooms + (p.bathrooms > 1 ? ' băi' : ' baie') + '.</p>' +
          '<p>Construit în ' + p.yearBuilt + ' (' + p.construction.toLowerCase() + '), are clasă energetică ' +
            p.energyClass + ', încălzire ' + p.heating.toLowerCase() + ' și orientare ' + p.orientation +
            '. Parcare: ' + p.parking + '.</p>' +
          '<p>' + (p.mode === 'rent' ? 'Disponibil pentru închiriere' : 'De vânzare') + ' la ' + p.priceStr +
            _ppm + ', listat de ' + agRo + '.</p>';
      } else {
        var typeWord = p.subtype ? p.subtype : (p.type === 'house' ? 'house' : (p.rooms + '-room apartment'));
        var agEn = agency.name || 'our agency';
        desc.innerHTML =
          '<p>This ' + typeWord + ' is located in ' + p.neighborhood + ', ' + p.city +
            ', offering ' + p.area + ' m² of ' + (p.furnished ? 'fully furnished' : 'unfurnished') +
            ' space across ' + p.rooms + ' room' + (p.rooms > 1 ? 's' : '') + ' and ' + p.bathrooms +
            ' bathroom' + (p.bathrooms > 1 ? 's' : '') + '.</p>' +
          '<p>Built in ' + p.yearBuilt + ' (' + p.construction.toLowerCase() + '), it has an energy class of ' +
            p.energyClass + ', ' + p.heating.toLowerCase() + ' heating and a ' + p.orientation +
            ' orientation. Parking: ' + p.parking + '.</p>' +
          '<p>' + (p.mode === 'rent' ? 'Available for rent' : 'For sale') + ' at ' + p.priceStr +
            _ppm + ', listed by ' + agEn + '.</p>';
      }
    }

    // --- similar listings (same horizontal card style as the page) ---
    var sim = document.querySelector('[data-pd-similar]');
    if (sim) {
      var others = IMOBIRO.properties.filter(function (x) { return x.id !== p.id && x.city === p.city; });
      if (others.length < 4) {
        others = others.concat(IMOBIRO.properties.filter(function (x) {
          return x.id !== p.id && others.indexOf(x) < 0;
        }));
      }
      var chip = function (icon, txt) {
        return '<div class="flex items-center gap-1 text-[10px] font-medium bg-gray-100 dark:bg-black px-2 py-1 rounded border border-gray-200 dark:border-gray-800"><span class="material-symbols-outlined text-gray-400 text-sm">' + icon + '</span>' + txt + '</div>';
      };
      sim.innerHTML = others.slice(0, 4).map(function (s) {
        var ppsqm = s.pricePerSqm ? ('€' + s.pricePerSqm.toLocaleString('en-US') + '/m²') : s.surface;
        return '<a href="property_detail_v1.html?id=' + s.id + '" class="group bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-visible hover:border-primary/50 transition-all duration-300 flex flex-col sm:flex-row cursor-pointer">' +
          '<div class="relative sm:w-64 h-48 sm:h-auto sm:self-stretch shrink-0 overflow-hidden rounded-t-xl sm:rounded-tr-none sm:rounded-l-xl">' +
            (s.status ? '<div class="absolute top-2 left-2 z-10 text-[10px] font-bold uppercase px-2 py-0.5 rounded" style="background:rgba(37,99,235,0.9);color:white;">' + s.status + '</div>' : '') +
            '<img class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" src="' + s.photo + '" alt="' + s.title + '"/>' +
          '</div>' +
          '<div class="p-4 flex flex-col justify-between w-full"><div>' +
            '<div class="flex flex-col items-start gap-1">' +
              '<h3 class="text-lg font-bold text-gray-900 dark:text-white truncate pr-2 group-hover:text-primary transition-colors leading-tight">' + s.title + '</h3>' +
              '<span class="text-primary font-extrabold text-xl whitespace-nowrap mt-1">' + s.price + '</span></div>' +
            '<p class="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1 mt-2 mb-3"><span class="material-symbols-outlined text-xs">location_on</span>' + s.address + '</p>' +
            '<div class="flex flex-wrap items-center gap-2 text-gray-700 dark:text-gray-300">' +
              chip('bed', s.rooms + ' ' + T('pd.rmsShort','Rms')) + chip('bathtub', (s.bathrooms || 1) + ' ' + T('pd.bthsShort','Bths')) + chip('square_foot', s.surface) +
            '</div></div>' +
            '<div class="flex items-center mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 gap-2">' +
              '<span class="text-xs text-gray-500 dark:text-gray-400 font-semibold">' + ppsqm + '</span></div>' +
          '</div></a>';
      }).join('');
    }

    // --- mortgage calculator slider defaults to this property's price ---
    var mp = document.getElementById('mort-price');
    if (mp && p.mode !== 'rent') {
      if (p.priceNum > (parseInt(mp.max, 10) || 0)) mp.max = String(p.priceNum);
      mp.value = p.priceNum;
      if (typeof window.calcMortgage === 'function') { try { window.calcMortgage(); } catch (e) {} }
    }

    // --- page title + "Open in Maps" link ---
    document.title = p.title + ', ' + p.city + ' — Imobiro';
    var mapsLink = document.getElementById('pd-maps-link');
    if (mapsLink) mapsLink.href = 'https://www.google.com/maps?q=' + p.lat + ',' + p.lng;

    // --- "Location & nearby" grid: filled from the SAME live Overpass fetch as the map ---
    var nearby = document.querySelector('[data-pd-nearby]');
    if (nearby && typeof window.loadPOIs === 'function') {
      window.loadPOIs(function () {
        var pois = (window.getPropertyPOIs && window.getPropertyPOIs()) || [];
        if (!pois.length) return;
        var seen = {}, picks = [];
        pois.slice().sort(function (a, b) { return (a.distVal || 0) - (b.distVal || 0); })
          .forEach(function (poi) { if (!seen[poi.cat]) { seen[poi.cat] = 1; picks.push(poi); } });
        nearby.innerHTML = picks.slice(0, 6).map(function (poi) {
          var c = poi.bg || '#6b7280';
          return '<div class="flex items-start gap-3 p-3 bg-gray-50 dark:bg-black rounded-xl border border-gray-200 dark:border-[#1a1a1a]">' +
            '<div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style="background:' + c + '22"><span class="material-symbols-outlined text-sm" style="color:' + c + '">' + (poi.icon || 'place') + '</span></div>' +
            '<div class="min-w-0"><p class="text-xs font-semibold text-gray-900 dark:text-white truncate">' + (poi.name || T('pd.nearbyPlaceFallback','Nearby place')) + '</p><p class="text-[11px] text-gray-500 dark:text-gray-400">' + (poi.dist || '') + '</p></div>' +
          '</div>';
        }).join('');
      });
    }

    // Expose coords for the page's existing map code (read by the PROP_LNG/LAT shim).
    window.PD_PROPERTY = p;
    window.PD_COORDS = { lng: p.lng, lat: p.lat };
    document.dispatchEvent(new CustomEvent('pd:ready', { detail: p }));
  }

  window.pdPopulate = run;
  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run);
})();
