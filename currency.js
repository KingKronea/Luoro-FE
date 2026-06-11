/**
 * currency.js — Imobiro.ro live currency converter
 * Source: frankfurter.app (ECB official rates, free, no API key, daily updates)
 *
 * USAGE:
 * 1. Add class="price-val" to any price <span> that shows a EUR amount
 * 2. Add the navbar wiring (see below)
 * 3. Include: <script src="currency.js"></script>
 *
 * NAVBAR — replace the currency <details> dropdown with:
 *
 *   <summary ...><span data-currency-label>EUR</span> ...</summary>
 *   <button data-currency-btn="EUR" onclick="CURRENCY.set('EUR')">EUR <span data-currency-check>check</span></button>
 *   <button data-currency-btn="RON" onclick="CURRENCY.set('RON')">RON <span data-currency-check style="display:none">check</span></button>
 *   <button data-currency-btn="USD" onclick="CURRENCY.set('USD')">USD <span data-currency-check style="display:none">check</span></button>
 *
 * PRICES — just add the class, keep the existing text:
 *   <span class="text-primary font-extrabold price-val">€150,000</span>
 *
 * FOR DYNAMIC CARDS — call CURRENCY.format(eurAmount) to get a formatted string,
 * and add class="price-val" + data-eur="VALUE" on the element so re-renders work.
 */

const CURRENCY = (() => {
  const API      = 'https://api.frankfurter.app/latest?from=EUR&to=RON,USD';
  const CACHE_KEY = 'imobiro_fx';
  const CURR_KEY  = 'imobiro_currency';
  const TTL       = 6 * 60 * 60 * 1000; // 6 hours

  let rates  = { EUR: 1, RON: 4.97, USD: 1.09 }; // fallback if offline + no cache
  let active = localStorage.getItem(CURR_KEY) || 'EUR';

  // ── Fetch rates (cached 6h) ────────────────────────────────────────────────
  async function fetchRates() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.ts < TTL) { rates = { EUR: 1, ...cached.data }; return; }
      const json = await (await fetch(API)).json();
      rates = { EUR: 1, ...json.rates };
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: json.rates }));
    } catch {
      try { const c = JSON.parse(localStorage.getItem(CACHE_KEY)); if (c) rates = { EUR: 1, ...c.data }; } catch {}
    }
  }

  // ── Parse EUR value from an element (reads displayed text on first call) ───
  function getEur(el) {
    if (el.dataset.eur) return parseFloat(el.dataset.eur);
    // Strip currency symbols, spaces, then remove thousands separators
    const num = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10);
    el.dataset.eur = num; // store so future renders always convert from EUR
    return num;
  }

  // ── Format a EUR amount in the active (or given) currency ─────────────────
  function format(eur, cur) {
    cur = cur || active;
    const val = Math.round(eur * (rates[cur] || 1)).toLocaleString('ro-RO');
    if (cur === 'RON') return `${val} lei`;
    if (cur === 'USD') return `$${val}`;
    return `€${val}`;
  }

  // ── Re-render all tagged price elements ───────────────────────────────────
  function renderAll() {
    document.querySelectorAll('.price-val').forEach(el => {
      const eur = getEur(el);
      if (eur) el.textContent = format(eur);
    });
    document.querySelectorAll('[data-currency-label]').forEach(el => el.textContent = active);
    document.querySelectorAll('[data-currency-btn]').forEach(btn => {
      const on = btn.dataset.currencyBtn === active;
      btn.style.color = on ? '#2563EB' : '';
      const chk = btn.querySelector('[data-currency-check]');
      if (chk) chk.style.display = on ? '' : 'none';
    });
  }

  // ── Public: switch currency ────────────────────────────────────────────────
  function set(code) {
    if (!rates[code]) return;
    active = code;
    localStorage.setItem(CURR_KEY, code);
    renderAll();
  }

  // ── Init ──────────────────────────────────────────────────────────────────
  async function init() {
    await fetchRates();
    if (active !== 'EUR') renderAll(); // re-render if user had non-EUR saved
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { set, format, renderAll };
})();
