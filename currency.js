/**
 * currency.js — Imobiro.ro live currency converter (PROPERTY prices only)
 * Source: frankfurter.app (ECB official rates, free, no API key, 6h cache).
 *
 * IMPORTANT: this converts LISTING/PROPERTY prices for display only. All prices
 * are STORED in EUR; subscription/boost/billing prices are ALWAYS shown in EUR
 * (don't tag those). When the user picks RON/USD we just show a converted number.
 *
 * USAGE:
 *  1. Tag each property price:  <span class="price-val" data-eur="150000">€150,000</span>
 *     (data-eur = the EUR number; the engine never re-parses localized text.)
 *  2. Navbar toggle wiring:
 *       <span data-currency-label>EUR</span>
 *       <button data-currency-btn="EUR" onclick="CURRENCY.set('EUR')">EUR <span data-currency-check>…</span></button>
 *       …RON, USD…
 *  3. Include: <script src="currency.js"></script>
 *  4. After rendering cards dynamically, call CURRENCY.renderAll().
 *
 * Filter helpers (search page):
 *   CURRENCY.get()            -> 'EUR'|'RON'|'USD'
 *   CURRENCY.symbol()         -> '€'|'lei'|'$'
 *   CURRENCY.rate(cur)        -> FX rate from EUR
 *   CURRENCY.toEur(amt)       -> active-currency amount -> EUR (for filtering)
 *   CURRENCY.fromEur(eur)     -> EUR -> active-currency number (unrounded)
 *   CURRENCY.roundSuggestion(amtActive) -> {eur, niceEur, niceInActive, worth}
 *   window.addEventListener('imobiro:currencychange', fn)  // fires on set()
 */

window.CURRENCY = (function () {
  var API       = 'https://api.frankfurter.app/latest?from=EUR&to=RON,USD,GBP';
  var CACHE_KEY = 'imobiro_fx';
  var CURR_KEY  = 'imobiro_currency';
  var TTL       = 6 * 60 * 60 * 1000; // 6h

  var rates  = { EUR: 1, RON: 4.97, USD: 1.09, GBP: 0.84 }; // fallback if offline + no cache
  var active = localStorage.getItem(CURR_KEY) || 'EUR';

  function fetchRates() {
    return new Promise(function (resolve) {
      try {
        var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.ts < TTL) { rates = { EUR: 1 }; for (var k in cached.data) rates[k] = cached.data[k]; return resolve(); }
      } catch (e) {}
      fetch(API).then(function (r) { return r.json(); }).then(function (json) {
        rates = { EUR: 1 }; for (var k in json.rates) rates[k] = json.rates[k];
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json.rates })); } catch (e) {}
        resolve();
      }).catch(function () {
        try { var c = JSON.parse(localStorage.getItem(CACHE_KEY)); if (c) { rates = { EUR: 1 }; for (var k in c.data) rates[k] = c.data[k]; } } catch (e) {}
        resolve();
      });
    });
  }

  // EUR value of an element: prefer data-eur; else parse the ORIGINAL text once.
  function getEur(el) {
    if (el.dataset.eur != null && el.dataset.eur !== '') return parseFloat(el.dataset.eur);
    var txt = String(el.textContent);
    if (el.dataset.suffix == null) {                                 // auto-preserve /m² and /mo
      if (/\/m²/.test(txt)) el.dataset.suffix = '/m²';
      else if (/\/mo|\/lun/i.test(txt)) el.dataset.suffix = '/mo';
    }
    var s = txt.replace(/[^0-9.]/g, '');                             // strip currency/letters
    var d = s.split('.');                                            // handle EU dot-thousands
    if (d.length > 2) s = d.join('');                               // 1.234.567 -> 1234567
    else if (d.length === 2 && d[1].length === 3) s = d.join('');   // 158.000  -> 158000
    var n = parseFloat(s);
    if (isNaN(n)) return 0;
    el.dataset.eur = n;
    return n;
  }

  function symbol(cur) { cur = cur || active; return cur === 'RON' ? 'lei' : cur === 'USD' ? '$' : cur === 'GBP' ? '£' : '€'; }
  function rate(cur) { return rates[cur || active] || 1; }
  function fromEur(eur, cur) { return eur * rate(cur); }       // numeric
  function toEur(amt, cur) { return amt / rate(cur); }         // active amount -> EUR

  // Format a EUR amount in the active (or given) currency, e.g. "150.000 lei".
  function format(eur, cur) {
    cur = cur || active;
    var val = Math.round(eur * rate(cur)).toLocaleString('ro-RO');
    if (cur === 'RON') return val + ' lei';
    if (cur === 'USD') return '$' + val;
    if (cur === 'GBP') return '£' + val;
    return '€' + val;
  }

  // Round a EUR amount UP to a clean figure (294,434 -> 300,000; 29,443 -> 30,000).
  function niceCeilEur(eur) {
    if (!(eur > 0)) return eur;
    var step = Math.pow(10, Math.floor(Math.log10(eur)) - 1);
    return Math.ceil(eur / step) * step;
  }
  // Given an amount typed in the ACTIVE currency, suggest a clean EUR round-up.
  function roundSuggestion(amtActive) {
    var eur = toEur(amtActive);
    var niceEur = niceCeilEur(eur);
    return { eur: eur, niceEur: niceEur, niceInActive: niceEur * rate(active), worth: (niceEur - eur) > Math.max(1, eur * 0.0015) };
  }

  function renderAll() {
    document.querySelectorAll('.price-val').forEach(function (el) {
      var eur = getEur(el);
      if (eur) el.textContent = format(eur) + (el.dataset.suffix || '');
    });
    document.querySelectorAll('[data-currency-label]').forEach(function (el) { el.textContent = active; });
    document.querySelectorAll('[data-currency-btn]').forEach(function (btn) {
      var on = btn.dataset.currencyBtn === active;
      btn.style.color = on ? '#2563EB' : '';
      var chk = btn.querySelector('[data-currency-check]');
      if (chk) chk.style.display = on ? '' : 'none';
    });
    document.querySelectorAll('[data-currency-select]').forEach(function (s) { if (s.value !== active) s.value = active; });
  }

  function set(code) {
    if (!rates[code]) return;
    active = code;
    try { localStorage.setItem(CURR_KEY, code); } catch (e) {}
    renderAll();
    window.dispatchEvent(new CustomEvent('imobiro:currencychange', { detail: { currency: code } }));
  }

  function init() { fetchRates().then(function () { renderAll(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return {
    set: set, format: format, renderAll: renderAll,
    get: function () { return active; }, symbol: symbol, rate: rate,
    fromEur: fromEur, toEur: toEur, roundSuggestion: roundSuggestion, niceCeilEur: niceCeilEur
  };
})();
