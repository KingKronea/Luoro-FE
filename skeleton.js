/* ============================================================
 * skeleton.js — listing-load skeletons (perceived performance).
 *
 * Shows shimmering placeholder cards while listings load. With the
 * mock data they'd flash for ~0ms, so we hold them for MIN_MS (1s)
 * by default — and once the real backend adds network latency they
 * naturally cover the real wait.
 *
 * Uses an OVERLAY: the real cards render underneath exactly as before
 * (so code that depends on cards existing keeps working); the skeleton
 * just floats on top for 1s, then fades out. Pure Tailwind
 * `animate-pulse` (opacity-based) — no gradients (design-system safe).
 *
 * USAGE — declarative (preferred):
 *   <div id="cards-list-scroll" data-skeleton="horizontal:8"> …
 *   <div id="home-newly-grid"   data-skeleton="vertical:6">  …
 * or programmatic:
 *   IMOBIRO.skeleton.overlay('cards-list-scroll', 8, 'horizontal');
 * ============================================================ */
(function (global) {
  var MIN_MS = 1000;

  function blk(extra) {
    return '<div class="rounded bg-[#e5e7eb] dark:bg-[#1a1a1a] animate-pulse ' + extra + '"></div>';
  }
  function cardH() { // horizontal (search results)
    return '<div class="flex gap-3.5 p-3 border border-[#e5e7eb] dark:border-[#222] rounded-xl bg-white dark:bg-[#111] mb-3">'
      + '<div class="shrink-0 w-[34%] min-w-[130px] h-[120px] rounded-xl bg-[#e5e7eb] dark:bg-[#1a1a1a] animate-pulse"></div>'
      + '<div class="flex-1 flex flex-col gap-2.5 pt-1">'
      +   blk('h-3 w-2/5') + blk('h-3.5 w-4/5') + blk('h-3 w-3/5')
      +   '<div class="mt-auto flex gap-2">' + blk('h-7 w-20') + blk('h-7 w-20') + '</div>'
      + '</div></div>';
  }
  function cardV() { // vertical (homepage / grid)
    return '<div class="border border-[#e5e7eb] dark:border-[#222] rounded-xl bg-white dark:bg-[#111] overflow-hidden">'
      + '<div class="w-full h-44 bg-[#e5e7eb] dark:bg-[#1a1a1a] animate-pulse"></div>'
      + '<div class="p-4 flex flex-col gap-2.5">'
      +   blk('h-4 w-3/5') + blk('h-3 w-4/5') + blk('h-3 w-2/5')
      + '</div></div>';
  }
  function cards(n, v) {
    var fn = (v === 'vertical') ? cardV : cardH, h = '', i;
    for (i = 0; i < (n || 6); i++) h += fn();
    return h;
  }

  // Nearest non-transparent background, so the overlay fully masks the real
  // cards underneath (and matches light/dark surface).
  function effBg(el) {
    var n = el;
    while (n && n.nodeType === 1) {
      var c = getComputedStyle(n).backgroundColor;
      if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c;
      n = n.parentElement;
    }
    return document.documentElement.classList.contains('dark') ? '#000000' : '#ffffff';
  }

  function overlay(target, n, variant) {
    var t = (typeof target === 'string') ? document.getElementById(target) : target;
    if (!t || t.querySelector(':scope > [data-imo-skel]')) return;
    if (getComputedStyle(t).position === 'static') t.style.position = 'relative';
    var ov = document.createElement('div');
    ov.setAttribute('data-imo-skel', '');
    ov.style.cssText = 'position:absolute;inset:0;z-index:5;overflow:hidden;background:' + effBg(t);
    ov.innerHTML = (variant === 'vertical')
      ? '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 p-1">' + cards(n, 'vertical') + '</div>'
      : '<div class="p-4">' + cards(n, 'horizontal') + '</div>';
    t.appendChild(ov);
    setTimeout(function () {
      ov.style.transition = 'opacity .3s';
      ov.style.opacity = '0';
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 320);
    }, MIN_MS);
  }

  function auto() {
    document.querySelectorAll('[data-skeleton]').forEach(function (el) {
      var parts = (el.getAttribute('data-skeleton') || 'horizontal').split(':');
      overlay(el, parseInt(parts[1], 10) || 6, parts[0] || 'horizontal');
    });
  }

  global.IMOBIRO = global.IMOBIRO || {};
  global.IMOBIRO.skeleton = { MIN_MS: MIN_MS, overlay: overlay, cards: cards };

  // Run AFTER the page's own render listeners (this script is included last),
  // so the overlay covers freshly-rendered real cards.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
  else auto();
})(typeof window !== 'undefined' ? window : this);
