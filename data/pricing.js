/* ============================================================
 * data/pricing.js — SINGLE SOURCE OF TRUTH for every price on the site.
 *
 * Change a number HERE and it propagates everywhere that reads it.
 *   - Static displays:   add a data-attr, fillDom() fills it on load
 *       <span data-price-tier="pro"></span>          -> "€14.99"
 *       <div  data-price-tier-mo="pro">€x<span>/mo</span></div>  (keeps the /mo)
 *       <span data-price-boost="extra:A"></span>     -> "€36"
 *       <span data-price-ext="3"></span>             -> "€1.49"
 *   - Calculators read the raw maps at calc-time:
 *       IMOBIRO.pricing.agencySlots[region][slots]
 *       IMOBIRO.pricing.boosts.extra.A
 *
 * ⚠️ LOAD ORDER: include AFTER data/imobiro.js (that file does
 *    `window.IMOBIRO = {…}` which would otherwise wipe .pricing).
 * ============================================================ */
(function (global) {
  var P = {
    currency: 'EUR',
    vatRate: 0.19,                 // Romania VAT
    vatLabel: 'VAT (19%)',
    promos: { IMOBIRO10: 0.10, LAUNCH20: 0.20, WELCOME15: 0.15 },

    // ── User subscription tiers (monthly, EUR). free => "Free". ──
    // ⚠️ user plans to rework these slightly — change them here only.
    tiers: {
      normal:  { id: 'normal',  name: 'Normal',  monthly: 0,     free: true },
      plus:    { id: 'plus',    name: 'Plus',    monthly: 4.99 },
      pro:     { id: 'pro',     name: 'Pro',     monthly: 14.99, popular: true },
      premium: { id: 'premium', name: 'Premium', monthly: 29.99 }
    },
    // Multi-month subscription bundle discounts (months -> fraction off).
    subscriptionDiscounts: { 1: 0, 3: 0.10, 6: 0.20, 12: 0.30 },

    // ── Agency slot pricing: region -> slot-count -> €/slot/month ──
    agencySlots: {
      bucharest: { 20:6.25, 30:5.80, 40:5.40, 50:5.00, 60:4.75, 70:4.55, 80:4.40, 90:4.30, 100:4.25, 150:3.80, 200:3.50, 250:3.35, 300:3.20, 400:3.00, 500:2.80, 750:2.65, 1000:2.50 },
      major:     { 20:3.90, 30:3.60, 40:3.35, 50:3.10, 60:2.95, 70:2.85, 80:2.75, 90:2.70, 100:2.65, 150:2.35, 200:2.20, 250:2.10, 300:2.00, 400:1.88, 500:1.75, 750:1.65, 1000:1.55 },
      rest:      { 20:2.50, 30:2.30, 40:2.15, 50:2.00, 60:1.90, 70:1.82, 80:1.76, 90:1.73, 100:1.70, 150:1.50, 200:1.40, 250:1.33, 300:1.25, 400:1.18, 500:1.10, 750:1.05, 1000:1.00 }
    },
    agencyDurationDiscounts: { 1: 0, 3: 0.10, 6: 0.15, 12: 0.25 },

    // ── Listing boosts: region tier A (Bucharest) / B (major) / C (rest) ──
    boostRegions: {
      A: ['București','Bucharest','Sector 1','Sector 2','Sector 3','Sector 4','Sector 5','Sector 6'],
      B: ['Cluj-Napoca','Cluj','Timișoara','Iași','Constanța','Brașov','Sibiu','Oradea']
    },
    boosts: {
      boost: { A: 22, B: 14, C: 8 },
      extra: { A: 36, B: 24, C: 14 }
    },
    // Listing-extension €/day by property class × region.
    boostExtensions: {
      studio: { A: 1.49, B: 0.99, C: 0.49 },
      small:  { A: 1.99, B: 1.49, C: 0.99 },
      large:  { A: 2.49, B: 1.99, C: 1.49 },
      house:  { A: 2.49, B: 1.99, C: 1.49 },
      luxury: { A: 3.00, B: 2.49, C: 1.99 }
    },
    // Extension display ladder (pricing page table, tier 1..6).
    extensionTiers: [0.49, 0.99, 1.49, 1.99, 2.49, 3.00],

    // ── formatters ──
    fmt: function (amount) {                 // "€14.99", "€22", "€0"
      if (amount == null) return '';
      var n = Number(amount);
      var s = (Math.round(n * 100) % 100 === 0) ? String(Math.round(n)) : n.toFixed(2);
      return '€' + s;
    },
    fmtRate: function (amount) {             // always 2dp, e.g. per-slot "€5.00"
      return '€' + Number(amount).toFixed(2);
    },

    // ── getters ──
    tierMonthly: function (id) { var t = this.tiers[id]; return t ? t.monthly : null; },
    tierPrice:   function (id) { var t = this.tiers[id]; return t ? (t.free ? 'Free' : this.fmt(t.monthly)) : ''; },
    boostPrice:  function (level, region) { return (this.boosts[level] || {})[region]; },
    slotRate:    function (region, slots) { return (this.agencySlots[region] || {})[slots]; },
    promoDiscount: function (code) { return this.promos[String(code || '').toUpperCase()] || 0; },

    // ── declarative DOM fill ──
    fillDom: function (root) {
      var self = this; root = root || document;
      root.querySelectorAll('[data-price-tier]').forEach(function (el) {
        el.textContent = self.tierPrice(el.getAttribute('data-price-tier'));
      });
      // price + sibling "/mo": replace only the leading text node
      root.querySelectorAll('[data-price-tier-mo]').forEach(function (el) {
        var t = self.tiers[el.getAttribute('data-price-tier-mo')]; if (!t) return;
        var price = self.fmt(t.monthly);
        if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.nodeValue = price;
        else el.insertBefore(document.createTextNode(price), el.firstChild);
      });
      root.querySelectorAll('[data-price-boost]').forEach(function (el) {
        var p = (el.getAttribute('data-price-boost') || '').split(':');  // "extra:A"
        var v = self.boostPrice(p[0], p[1]);
        if (v != null) el.textContent = self.fmt(v);
      });
      root.querySelectorAll('[data-price-ext]').forEach(function (el) {
        var v = self.extensionTiers[parseInt(el.getAttribute('data-price-ext'), 10) - 1];
        if (v != null) el.textContent = self.fmtRate(v);   // 2dp ladder (€3.00 not €3)
      });
      root.querySelectorAll('[data-price-slot]').forEach(function (el) {   // "bucharest:50"
        var p = (el.getAttribute('data-price-slot') || '').split(':');
        var v = self.slotRate(p[0], parseInt(p[1], 10));
        if (v != null) el.textContent = self.fmtRate(v);
      });
    }
  };

  global.IMOBIRO = global.IMOBIRO || {};
  global.IMOBIRO.pricing = P;
  global.IMOBIROPRICING = P;

  global.addEventListener('DOMContentLoaded', function () { try { P.fillDom(document); } catch (e) {} });
})(typeof window !== 'undefined' ? window : this);
