/**
 * cookie-banner.js — Imobiro.ro GDPR cookie consent
 *
 * USAGE: Add one line before </body> on every page:
 *   <script src="cookie-banner.js"></script>
 *
 * Features: granular category toggles, dark-mode aware (pure CSS),
 * slide-up animation, never shows again once a choice is made.
 *
 * localStorage key: 'imobiro_cookie_consent'
 * Format: { accepted: true, prefs: { functional, analytics, marketing }, ts }
 */

(function () {
  const KEY = 'imobiro_cookie_consent';

  // Already decided — do nothing
  try {
    var stored = JSON.parse(localStorage.getItem(KEY));
    if (stored && stored.accepted) return;
  } catch (e) {}

  var prefs = { functional: true, analytics: true, marketing: false };

  // ── Styles ─────────────────────────────────────────────────────────────────
  var style = document.createElement('style');
  style.textContent = `
    /* ── Banner ── */
    #ck-banner {
      position: fixed; bottom: 24px; left: 50%;
      transform: translateX(-50%) translateY(140px);
      opacity: 0; z-index: 99998;
      width: calc(100% - 32px); max-width: 780px;
      background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px;
      padding: 18px 22px;
      display: flex; align-items: center; gap: 16px;
      font-family: Inter, sans-serif;
      transition: transform 0.38s cubic-bezier(0.34,1.4,0.64,1), opacity 0.3s;
    }
    #ck-banner.ck-show { transform: translateX(-50%) translateY(0); opacity: 1; }
    #ck-banner.ck-hide { transform: translateX(-50%) translateY(140px); opacity: 0; pointer-events: none; }
    html.dark #ck-banner { background: #111111; border-color: #222222; }

    #ck-icon { font-size: 26px; color: #2563EB; flex-shrink: 0; }

    #ck-body { flex: 1; }
    #ck-body strong { display: block; font-size: 13px; font-weight: 700; color: #111827; margin-bottom: 2px; }
    html.dark #ck-body strong { color: #e5e5e5; }
    #ck-body p { margin: 0; font-size: 12px; color: #6b7280; line-height: 1.5; }
    html.dark #ck-body p { color: #9ca3af; }
    #ck-body a { color: #2563EB; font-weight: 500; text-decoration: none; }
    #ck-body a:hover { text-decoration: underline; }

    #ck-btns { display: flex; gap: 8px; align-items: center; flex-shrink: 0; }
    .ck-btn-ghost {
      height: 36px; padding: 0 14px; background: transparent;
      border: 1px solid #e5e7eb; border-radius: 8px;
      font-family: Inter, sans-serif; font-size: 12px; font-weight: 600;
      color: #6b7280; cursor: pointer; white-space: nowrap;
      transition: border-color 0.15s, color 0.15s;
    }
    .ck-btn-ghost:hover { border-color: #9ca3af; color: #374151; }
    html.dark .ck-btn-ghost { border-color: #333; color: #9ca3af; }
    html.dark .ck-btn-ghost:hover { border-color: #555; color: #e5e5e5; }
    #ck-accept {
      height: 36px; padding: 0 18px; border: none; border-radius: 8px;
      font-family: Inter, sans-serif; font-size: 12px; font-weight: 700;
      color: white; background: #2563EB; cursor: pointer; white-space: nowrap;
      transition: background 0.15s;
    }
    #ck-accept:hover { background: #1d4ed8; }

    /* ── Modal overlay ── */
    #ck-overlay {
      display: none; position: fixed; inset: 0; z-index: 99999;
      background: rgba(0,0,0,0.55);
      align-items: center; justify-content: center; padding: 16px;
    }
    #ck-overlay.ck-modal-open { display: flex; }

    /* ── Modal card ── */
    #ck-modal {
      background: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px;
      padding: 28px; max-width: 480px; width: 100%;
      font-family: Inter, sans-serif; max-height: 90vh; overflow-y: auto;
    }
    html.dark #ck-modal { background: #111111; border-color: #222; }

    #ck-modal-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;
    }
    #ck-modal-header h2 { margin: 0; font-size: 16px; font-weight: 700; color: #111827; }
    html.dark #ck-modal-header h2 { color: #e5e5e5; }
    #ck-modal-close {
      background: none; border: none; cursor: pointer; padding: 4px;
      color: #6b7280; display: flex; align-items: center; border-radius: 6px;
      transition: color 0.15s, background 0.15s;
    }
    #ck-modal-close:hover { color: #111827; background: #f3f4f6; }
    html.dark #ck-modal-close { color: #9ca3af; }
    html.dark #ck-modal-close:hover { color: #e5e5e5; background: #1a1a1a; }

    #ck-modal-desc { margin: 0 0 20px; font-size: 13px; color: #6b7280; }
    html.dark #ck-modal-desc { color: #9ca3af; }

    /* ── Toggle rows ── */
    #ck-toggles { display: flex; flex-direction: column; gap: 0; margin-bottom: 24px; }
    .ck-tog-row {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 12px; padding: 14px 0; border-bottom: 1px solid #f3f4f6;
    }
    .ck-tog-row:last-child { border-bottom: none; }
    html.dark .ck-tog-row { border-bottom-color: #1a1a1a; }
    .ck-tog-label strong { display: block; font-size: 13px; font-weight: 600; color: #111827; margin-bottom: 2px; }
    html.dark .ck-tog-label strong { color: #e5e5e5; }
    .ck-tog-label span { font-size: 12px; color: #6b7280; }
    html.dark .ck-tog-label span { color: #9ca3af; }

    .ck-toggle {
      width: 40px; height: 22px; border-radius: 11px; flex-shrink: 0;
      position: relative; transition: background 0.2s;
      background: #d1d5db; cursor: pointer;
    }
    .ck-toggle.on { background: #2563EB; }
    .ck-toggle.disabled { opacity: 0.6; cursor: not-allowed; }
    .ck-toggle::after {
      content: ''; position: absolute; top: 3px; left: 3px;
      width: 16px; height: 16px; border-radius: 50%;
      background: white; transition: transform 0.2s;
    }
    .ck-toggle.on::after { transform: translateX(18px); }

    /* ── Modal footer ── */
    #ck-modal-footer { display: flex; gap: 8px; justify-content: flex-end; }
    #ck-save {
      height: 38px; padding: 0 20px; border: none; border-radius: 8px;
      font-family: Inter, sans-serif; font-size: 13px; font-weight: 700;
      color: white; background: #2563EB; cursor: pointer;
      transition: background 0.15s;
    }
    #ck-save:hover { background: #1d4ed8; }

    /* ── Mobile ── */
    @media (max-width: 600px) {
      #ck-banner { flex-direction: column; align-items: flex-start; gap: 12px; bottom: 16px; }
      #ck-icon { display: none; }
      #ck-btns { width: 100%; flex-wrap: wrap; }
      #ck-btns .ck-btn-ghost, #ck-btns #ck-accept { flex: 1; text-align: center; justify-content: center; }
    }
  `;
  document.head.appendChild(style);

  // ── Banner HTML ────────────────────────────────────────────────────────────
  var banner = document.createElement('div');
  banner.id = 'ck-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie consent');
  banner.innerHTML = `
    <span id="ck-icon" class="material-symbols-outlined">cookie</span>
    <div id="ck-body">
      <strong>Imobiro.ro uses cookies</strong>
      <p>Essential cookies keep the site working. Optional cookies improve your experience and show relevant listings.
        See our <a href="privacy.html">Privacy Policy</a> and <a href="gdpr.html">Cookie Policy</a>.</p>
    </div>
    <div id="ck-btns">
      <button class="ck-btn-ghost" id="ck-manage">Manage</button>
      <button class="ck-btn-ghost" id="ck-reject">Essential only</button>
      <button id="ck-accept">Accept All</button>
    </div>
  `;

  // ── Modal HTML ─────────────────────────────────────────────────────────────
  var overlay = document.createElement('div');
  overlay.id = 'ck-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Cookie preferences');
  overlay.innerHTML = `
    <div id="ck-modal">
      <div id="ck-modal-header">
        <h2>Cookie Preferences</h2>
        <button id="ck-modal-close" aria-label="Close">
          <span class="material-symbols-outlined" style="font-size:20px">close</span>
        </button>
      </div>
      <p id="ck-modal-desc">Choose which cookies you allow. Essential cookies are always active.</p>

      <div id="ck-toggles">
        <div class="ck-tog-row">
          <div class="ck-tog-label">
            <strong>Essential</strong>
            <span>Authentication, session management. Cannot be disabled.</span>
          </div>
          <div class="ck-toggle on disabled" aria-disabled="true"></div>
        </div>
        <div class="ck-tog-row">
          <div class="ck-tog-label">
            <strong>Functional</strong>
            <span>Dark mode, saved searches, language preference.</span>
          </div>
          <div class="ck-toggle on" id="tog-functional" role="switch" aria-checked="true" tabindex="0"></div>
        </div>
        <div class="ck-tog-row">
          <div class="ck-tog-label">
            <strong>Analytics</strong>
            <span>Anonymous usage statistics to improve our service.</span>
          </div>
          <div class="ck-toggle on" id="tog-analytics" role="switch" aria-checked="true" tabindex="0"></div>
        </div>
        <div class="ck-tog-row">
          <div class="ck-tog-label">
            <strong>Marketing</strong>
            <span>Personalized ads and interest-based content.</span>
          </div>
          <div class="ck-toggle" id="tog-marketing" role="switch" aria-checked="false" tabindex="0"></div>
        </div>
      </div>

      <div id="ck-modal-footer">
        <button class="ck-btn-ghost" id="ck-modal-reject">Essential only</button>
        <button id="ck-save">Save Preferences</button>
      </div>
    </div>
  `;

  document.body.appendChild(banner);
  document.body.appendChild(overlay);

  // ── Helpers ────────────────────────────────────────────────────────────────
  function saveAndDismiss(p) {
    localStorage.setItem(KEY, JSON.stringify({ accepted: true, prefs: p, ts: Date.now() }));
    banner.classList.remove('ck-show');
    banner.classList.add('ck-hide');
    overlay.classList.remove('ck-modal-open');
    setTimeout(function () { banner.remove(); overlay.remove(); style.remove(); }, 420);
  }

  function updateToggles() {
    ['functional', 'analytics', 'marketing'].forEach(function (k) {
      var el = document.getElementById('tog-' + k);
      if (!el) return;
      el.classList.toggle('on', !!prefs[k]);
      el.setAttribute('aria-checked', !!prefs[k]);
    });
  }

  function openModal() {
    updateToggles();
    overlay.classList.add('ck-modal-open');
  }

  function closeModal() {
    overlay.classList.remove('ck-modal-open');
  }

  // ── Events ─────────────────────────────────────────────────────────────────
  document.getElementById('ck-accept').addEventListener('click', function () {
    saveAndDismiss({ functional: true, analytics: true, marketing: true });
  });

  document.getElementById('ck-reject').addEventListener('click', function () {
    saveAndDismiss({ functional: false, analytics: false, marketing: false });
  });

  document.getElementById('ck-manage').addEventListener('click', openModal);
  document.getElementById('ck-modal-close').addEventListener('click', closeModal);

  document.getElementById('ck-modal-reject').addEventListener('click', function () {
    saveAndDismiss({ functional: false, analytics: false, marketing: false });
  });

  document.getElementById('ck-save').addEventListener('click', function () {
    saveAndDismiss({ functional: prefs.functional, analytics: prefs.analytics, marketing: prefs.marketing });
  });

  // Toggle clicks
  ['functional', 'analytics', 'marketing'].forEach(function (k) {
    var el = document.getElementById('tog-' + k);
    if (!el) return;
    function toggle() { prefs[k] = !prefs[k]; updateToggles(); }
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
  });

  // Close modal on overlay backdrop click
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal();
  });

  // ── Show banner after short delay ──────────────────────────────────────────
  function show() {
    setTimeout(function () { banner.classList.add('ck-show'); }, 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }

})();
