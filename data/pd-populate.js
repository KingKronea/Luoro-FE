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
      furnishedLabel: p.furnished ? 'Furnished' : 'Unfurnished',
      pricePerSqmStr: p.pricePerSqm ? ('€' + p.pricePerSqm.toLocaleString('en-US') + '/m²') : '—',
      agentName:  agent.name,  agentPhone: agent.phone, agentEmail: agent.email,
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

    // --- similar listings ---
    var sim = document.querySelector('[data-pd-similar]');
    if (sim) {
      var others = IMOBIRO.properties.filter(function (x) { return x.id !== p.id && x.city === p.city; });
      if (others.length < 4) {
        others = others.concat(IMOBIRO.properties.filter(function (x) {
          return x.id !== p.id && others.indexOf(x) < 0;
        }));
      }
      sim.innerHTML = others.slice(0, 4).map(function (s) {
        return '<a href="property_detail_v1.html?id=' + s.id + '" class="block rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:border-primary/50 transition">' +
          '<img src="' + s.photo + '" class="w-full h-40 object-cover"/>' +
          '<div class="p-3">' +
            '<div class="text-primary font-extrabold">' + s.priceStr + '</div>' +
            '<div class="text-sm font-bold text-gray-900 dark:text-white truncate">' + s.title + '</div>' +
            '<div class="text-xs text-gray-500 dark:text-gray-400">' + s.address + '</div>' +
          '</div></a>';
      }).join('');
    }

    // Expose coords for the page's existing map code (read by the PROP_LNG/LAT shim).
    window.PD_PROPERTY = p;
    window.PD_COORDS = { lng: p.lng, lat: p.lat };
    document.dispatchEvent(new CustomEvent('pd:ready', { detail: p }));
  }

  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run);
})();
