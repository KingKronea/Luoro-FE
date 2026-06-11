/* ============================================================
 * dash-hydrate.js — fills dashboard / saved property CARDS with
 * real listings from the shared DB (data/mock-data.js).
 *
 * Tag a card element with  data-prop-id="N"  and this script
 * overwrites its title, price, address, photo and spec chips with
 * property N from the database. ALL other dashboard markup and
 * behaviour (filters, map pins, analytics, buttons) is untouched.
 * Cards without data-prop-id are left exactly as-is.
 * ============================================================ */
(function () {
  function hydrate(card) {
    var p = window.IMOBIRO && IMOBIRO.propertyById(parseInt(card.getAttribute('data-prop-id'), 10));
    if (!p) return;

    // Title — first <h3> in the card
    var h3 = card.querySelector('h3');
    if (h3) h3.textContent = p.title;

    // Price — first leaf element whose text is a € amount and isn't struck through
    var priceEl = null;
    card.querySelectorAll('span, div').forEach(function (el) {
      if (priceEl) return;
      if (el.children.length === 0 && /^€/.test(el.textContent.trim()) &&
          !/line-through/.test(el.className)) priceEl = el;
    });
    if (priceEl) priceEl.textContent = (p.mode === 'rent') ? p.priceStr : ('€ ' + p.priceNum.toLocaleString('en-US'));

    // Photo — first <img>
    var img = card.querySelector('img');
    if (img) { img.removeAttribute('srcset'); img.src = p.photo; }

    // Address — the element whose direct child icon is "location_on"
    card.querySelectorAll('p, div').forEach(function (el) {
      var ic = el.querySelector(':scope > .material-symbols-outlined, :scope > .material-icons');
      if (ic && ic.textContent.trim() === 'location_on') {
        var keep = ic.cloneNode(true);
        el.innerHTML = '';
        el.appendChild(keep);
        el.appendChild(document.createTextNode(' ' + p.address));
      }
    });

    // Spec chips — keyed off the chip's material icon (safe: analytics rows use other icons)
    card.querySelectorAll('.material-symbols-outlined, .material-icons').forEach(function (ic) {
      var name = ic.textContent.trim(), txt = null;
      if (name === 'bed' || name === 'king_bed')      txt = p.rooms + ' Rooms';
      else if (name === 'square_foot')                txt = p.area + ' m²';
      else if (name === 'bathtub')                    txt = (p.bathrooms || 1) + ' Bath';
      else if (name === 'layers')                     txt = p.type === 'house'
                                                          ? ('P+' + Math.max(1, (p.totalFloors || 2) - 1))
                                                          : ((p.floor != null ? p.floor : '-') + '/' + (p.totalFloors || '-'));
      if (txt == null) return;
      var chip = ic.parentElement;
      // only treat as a chip if the icon sits directly in a small pill (icon + text only)
      if (chip.querySelector('h3, button, img')) return;
      while (chip.lastChild && chip.lastChild !== ic) chip.removeChild(chip.lastChild);
      chip.appendChild(document.createTextNode(' ' + txt));
    });
  }

  function run() {
    if (!window.IMOBIRO) return;
    document.querySelectorAll('[data-prop-id]').forEach(hydrate);
  }
  if (document.readyState !== 'loading') run();
  else document.addEventListener('DOMContentLoaded', run);

  // Re-hydrate if the dashboard re-renders cards dynamically.
  window.dashHydrate = run;
})();
