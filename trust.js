/* ============================================================
 * trust.js — Imobiro Trust & Transparency layer (the competitive wedge)
 *
 * Derives and renders the trust signals buyers care about, from a
 * property record. Kept deterministic so the SAME property shows the
 * SAME badges everywhere (search cards, property detail, admin queue).
 *
 *   • Commission transparency  (Preț final / Comision X% / Nedeclarat)
 *   • Verified-owner badge
 *   • Owner-direct vs. agency
 *   • Listing completeness score (0–100)
 *   • Days on market
 *
 * USAGE (HTML side — no JS needed, respects the layout/JS split):
 *   <span data-trust="commission"></span>   → commission badge
 *   <span data-trust="verified"></span>     → verified-owner badge (only if verified)
 *   <span data-trust="owner"></span>        → "Owner-direct" / agency badge
 *   <div  data-trust="badges"></div>        → all of the above, in a row
 *   <span data-trust="dom"></span>          → "23 days on market"
 *   <div  data-trust="completeness"></div>  → completeness meter + %
 *   <span data-trust="score"></span>        → just the % number
 *
 * On a property-detail page it auto-fills when pd-populate.js fires the
 * `pd:ready` event. Elsewhere call IMOBIROTrust.fill(propertyRecord).
 *
 * ▶ TO GO LIVE: replace the derive*() heuristics below with the real
 *   fields once the backend stores commission/verification/score.
 * ============================================================ */
(function (global) {
  "use strict";
  function T(k,fb){ if(typeof window!=="undefined"&&window.t){var v=window.t(k);return v===k?fb:v;} return fb; }

  var TODAY = new Date('2026-06-12');
  function daysBetween(d) {
    if (!d) return null;
    return Math.max(0, Math.round((TODAY - new Date(d)) / 86400000));
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // Fields that make a listing "complete" — mirrors the admin dashboard.
  var SCORE_FIELDS = ['title','price','priceNum','area','rooms','bathrooms','floor',
    'yearBuilt','energyClass','construction','heating','orientation','parking',
    'balcony','photos','address','furnished'];

  function completeness(p) {
    var filled = 0, total = SCORE_FIELDS.length;
    SCORE_FIELDS.forEach(function (f) {
      var v = p[f];
      if (f === 'photos') { if (v && v.length >= 4) filled++; return; }
      if (f === 'furnished') { filled++; return; } // boolean, always answered
      if (v !== null && v !== undefined && v !== '' && v !== '—') filled++;
    });
    return Math.round(filled / total * 100);
  }

  // Deterministic heuristics — identical logic to admin_dashboard.html so
  // moderators and buyers see the same signal for the same listing.
  function commissionTier(p) {
    if (p.commission) return p.commission;          // honour real field if present
    var r = (p.id || 0) % 3;
    return r === 0 ? 'final' : (r === 1 ? 'declared' : 'undeclared');
  }
  function ownerType(p) {
    if (p.owner) return p.owner;
    return (p.id || 0) % 3 === 0 ? 'owner' : 'agency';
  }
  function isVerified(p) {
    if (typeof p.verified === 'boolean') return p.verified;
    return ((p.id || 0) * 7) % 5 < 3;
  }
  // Declared-commission rate (%). Honour a real field; else deterministic for the mock.
  function commissionRate(p) {
    if (p.commissionRate != null) return p.commissionRate;
    var rates = [1.0, 1.5, 2.0, 2.5, 3.0];
    return rates[((p.id || 0) * 3) % rates.length];
  }

  function derive(p) {
    p = p || {};
    return {
      commission: commissionTier(p),
      commissionRate: commissionRate(p),
      owner: ownerType(p),
      verified: isVerified(p),
      score: completeness(p),
      dom: daysBetween(p.listedDate)
    };
  }

  // ── badge HTML ────────────────────────────────────────────────────
  function commissionBadge(tier, rate) {
    if (tier === 'final')
      return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(16,185,129,0.1);color:#059669;" title="'+T('tr.priceFinalT','The seller has committed to a final price — no buyer commission on top.')+'"><span class="material-symbols-outlined" style="font-size:13px">verified</span>'+T('tr.priceFinal','Preț final')+'</span>';
    if (tier === 'declared') {
      var r = (rate != null ? rate : 2);
      var rStr = (Math.round(r * 10) / 10).toString().replace(/\.0$/, '');
      return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(245,158,11,0.1);color:#d97706;" title="'+T('tr.commDeclaredPre','Agency commission declared up front: ')+rStr + '%.">' + rStr + '% '+T('tr.commissionWord','comision')+'</span>';
    }
    return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(239,68,68,0.1);color:#dc2626;" title="'+T('tr.commUndeclaredT','Commission not declared — ask the agent before viewing.')+'"><span class="material-symbols-outlined" style="font-size:13px">help</span>'+T('tr.commUndeclared','Comision nedeclarat')+'</span>';
  }
  function verifiedBadge(verified) {
    if (!verified) return '';
    return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(37,99,235,0.1);color:#2563EB;" title="'+T('tr.verifiedOwnerT','Owner identity / phone verified by Imobiro.')+'"><span class="material-symbols-outlined" style="font-size:13px">gpp_good</span>'+T('tr.verifiedOwner','Proprietar verificat')+'</span>';
  }
  function ownerBadge(owner) {
    if (owner === 'owner')
      return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(16,185,129,0.1);color:#059669;" title="'+T('tr.directOwnerT','Listed directly by the owner — no agency.')+'"><span class="material-symbols-outlined" style="font-size:13px">person</span>'+T('tr.directOwner','Direct proprietar')+'</span>';
    return '<span class="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full" style="background:rgba(37,99,235,0.06);color:#6b7280;" title="'+T('tr.agencyT','Listed by an agency.')+'"><span class="material-symbols-outlined" style="font-size:13px">apartment</span>'+T('tr.agency','Agenție')+'</span>';
  }
  function scoreColor(s) { return s >= 80 ? '#059669' : (s >= 60 ? '#d97706' : '#dc2626'); }
  function scoreLabel(s) { return s >= 80 ? T('tr.scoreComplete','Listing complet') : (s >= 60 ? T('tr.scoreAlmost','Aproape complet') : T('tr.scoreMissing','Date lipsă')); }

  function badgesHTML(t) {
    return [commissionBadge(t.commission, t.commissionRate), verifiedBadge(t.verified), ownerBadge(t.owner)]
      .filter(Boolean).join(' ');
  }
  function completenessHTML(t) {
    var c = scoreColor(t.score);
    return '<div class="flex items-center gap-2">' +
      '<div class="flex-1 h-2 rounded-full overflow-hidden" style="background:rgba(107,114,128,0.15)">' +
        '<div class="h-full rounded-full" style="width:' + t.score + '%;background:' + c + '"></div></div>' +
      '<span class="text-xs font-bold whitespace-nowrap" style="color:' + c + '">' + t.score + '% · ' + scoreLabel(t.score) + '</span>' +
    '</div>';
  }
  function domHTML(t) {
    if (t.dom == null) return '';
    return t.dom + ' ' + (t.dom === 1 ? T('tr.day','day') : T('tr.days','days')) + ' ' + T('tr.onMarket','on market');
  }

  // ── fill the DOM ──────────────────────────────────────────────────
  function fill(p, root) {
    if (!p) return;
    var t = derive(p);
    (root || document).querySelectorAll('[data-trust]').forEach(function (el) {
      switch (el.getAttribute('data-trust')) {
        case 'badges':       el.innerHTML = badgesHTML(t); break;
        case 'commission':   el.innerHTML = commissionBadge(t.commission, t.commissionRate); break;
        case 'verified':     el.innerHTML = verifiedBadge(t.verified); break;
        case 'owner':        el.innerHTML = ownerBadge(t.owner); break;
        case 'completeness': el.innerHTML = completenessHTML(t); break;
        case 'score':        el.textContent = t.score + '%'; break;
        case 'dom':          el.textContent = domHTML(t); break;
      }
    });
    return t;
  }

  global.IMOBIROTrust = {
    derive: derive, fill: fill,
    badgesHTML: badgesHTML, completenessHTML: completenessHTML,
    commissionBadge: commissionBadge, verifiedBadge: verifiedBadge,
    ownerBadge: ownerBadge, completeness: completeness, daysOnMarket: daysBetween
  };

  // Auto-wire on property-detail pages (pd-populate.js dispatches this).
  document.addEventListener('pd:ready', function (e) { fill(e.detail); });
  // If pd-populate already ran before this script loaded:
  if (global.PD_PROPERTY) fill(global.PD_PROPERTY);

})(typeof window !== 'undefined' ? window : this);
