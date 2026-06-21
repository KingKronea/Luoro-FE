/* ============================================================
 * ugc-translate.js — runtime translator for USER-GENERATED CONTENT
 * (listing titles, descriptions, chat messages, reviews, bios).
 *
 * Chrome/UI strings are handled by i18n.js (static dictionary).
 * THIS handles dynamic content that can't be pre-keyed because in
 * production it's typed by users and stored in the DB.
 *
 * v2 — now BIDIRECTIONAL + MULTILINGUAL (ro/en/de/hu/it/fr).
 * The old version only did EN→RO. The cross-language vision needs any
 * reader to read any author's content in their own language, and two
 * users in different languages to chat with each other. So translate()
 * now takes (text, toLang, fromLang) and resolves in any direction.
 *
 * Resolution order for translate(text, toLang, fromLang):
 *   1. legacy OVERRIDES[toLang][text]      (curated EN→x demo strings)
 *   2. PHRASES concept table               (deterministic, bidirectional)
 *   3. structured-title pattern "<Type> in <Place>"
 *   4. provider(text, toLang, fromLang)    (machine translation)
 *   5. localStorage cache of provider results
 *
 * PRODUCTION: replace `_provider` via IMOBIROUGC.setProvider(fn) with a
 * call to your MT backend. The right pattern is translate-AT-PUBLISH:
 * when a listing is saved, MT it once and store {title_en, title_ro, …}
 * in the DB, then serve the field for the chosen language. For CHAT,
 * store each message in its original language + sender lang and MT on
 * display to the reader's language (cache per message). This file is the
 * front-end seam for all of that.
 *
 * USAGE:
 *   - JS-built content (card builders): wrap the value -> tr(p.title)
 *   - Static mock content in HTML: add data-ugc -> <h3 data-ugc>Loft in X</h3>
 *     (auto-translated on load + language switch; source lang auto-detected)
 *   - Chat bubbles: IMOBIROUGC.tline(msg, readerLang) -> {display,toggle,…}
 * ============================================================ */
(function () {
  'use strict';

  var CACHE_KEY = 'imobiro_ugc_cache_v2';
  var _cache = {};
  try { _cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch (e) {}
  function _saveCache() { try { localStorage.setItem(CACHE_KEY, JSON.stringify(_cache)); } catch (e) {} }

  function _norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function _key(s) { return _norm(s).toLowerCase(); }

  // Reader language. Prefers i18n.js (window.getLang); on pages without i18n
  // (e.g. the mobile pages, pending the mobile i18n port) falls back to the
  // shared `imobiro_lang` preference, then 'ro'. So translation works with or
  // without the i18n layer present.
  function _curLang() {
    if (window.getLang) { try { return window.getLang(); } catch (e) {} }
    try { return localStorage.getItem('imobiro_lang') || 'ro'; } catch (e) { return 'ro'; }
  }

  // ── HTML escaping helpers (content + attributes) ──
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escAttr(s) {
    return esc(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // ── 1. Legacy overrides (EN-source → target). Kept for back-compat. ──
  var OVERRIDES = {};

  // ── 2. Concept table: one row = same meaning across languages. ──
  // Gives deterministic, bidirectional translation for demo content.
  // In production the MT backend (setProvider) covers everything else.
  var PHRASES = [
    // ---- Listing types ----
    { en: 'Studio', ro: 'Garsonieră', de: 'Einzimmerwohnung' },
    { en: 'Loft', ro: 'Loft', de: 'Loft' },
    { en: 'Penthouse', ro: 'Penthouse', de: 'Penthouse' },
    { en: 'Villa', ro: 'Vilă', de: 'Villa' },
    { en: 'Townhouse', ro: 'Casă înșiruită', de: 'Reihenhaus' },
    { en: 'Detached House', ro: 'Casă individuală', de: 'Einfamilienhaus' },
    { en: 'Semi-Detached House', ro: 'Casă cuplată', de: 'Doppelhaushälfte' },
    { en: '1-Room Apartment', ro: 'Apartament 1 cameră', de: '1-Zimmer-Wohnung' },
    { en: '2-Room Apartment', ro: 'Apartament 2 camere', de: '2-Zimmer-Wohnung' },
    { en: '3-Room Apartment', ro: 'Apartament 3 camere', de: '3-Zimmer-Wohnung' },
    { en: '4-Room Apartment', ro: 'Apartament 4 camere', de: '4-Zimmer-Wohnung' },
    { en: '5-Room Apartment', ro: 'Apartament 5 camere', de: '5-Zimmer-Wohnung' },
    { en: 'Modern Loft', ro: 'Loft modern', de: 'Modernes Loft' },
    { en: 'Family Villa', ro: 'Vilă de familie', de: 'Familienvilla' },
    { en: 'Luxury Penthouse', ro: 'Penthouse de lux', de: 'Luxus-Penthouse' },
    // ---- Demo listing titles (don't fit the generic pattern) ----
    { en: 'Modern Loft in Floreasca', ro: 'Loft modern în Floreasca', de: 'Modernes Loft in Floreasca' },
    { en: 'Modern Loft in Downtown', ro: 'Loft modern în centru', de: 'Modernes Loft im Zentrum' },
    { en: 'Family Villa with Garden – Băneasa', ro: 'Vilă de familie cu grădină – Băneasa', de: 'Familienvilla mit Garten – Băneasa' },
    { en: 'Family Villa – Băneasa', ro: 'Vilă de familie – Băneasa', de: 'Familienvilla – Băneasa' },
    { en: 'Luxury Penthouse with City View', ro: 'Penthouse de lux cu vedere la oraș', de: 'Luxus-Penthouse mit Stadtblick' },
    { en: 'Studio in Tineretului', ro: 'Garsonieră în Tineretului', de: 'Einzimmerwohnung in Tineretului' },
    { en: 'Penthouse Herăstrău', ro: 'Penthouse Herăstrău', de: 'Penthouse Herăstrău' },
    { en: 'Studio Militari', ro: 'Garsonieră Militari', de: 'Einzimmerwohnung Militari' },
    { en: 'Building Plot – Snagov', ro: 'Teren de construcție – Snagov', de: 'Baugrundstück – Snagov' },

    // ---- Chat: account demo, conversation 1 (buyer EN ↔ owner RO) ----
    { en: "Hi, I'm interested in the apartment in Floreasca. Is it still available?",
      ro: 'Bună, sunt interesat de apartamentul din Floreasca. Mai este disponibil?',
      de: 'Hallo, ich interessiere mich für die Wohnung in Floreasca. Ist sie noch verfügbar?' },
    { ro: 'Da, este încă disponibil! Doriți să programați o vizionare?',
      en: "Yes, it's still available! Would you like to schedule a viewing?",
      de: 'Ja, sie ist noch verfügbar! Möchten Sie eine Besichtigung vereinbaren?' },
    { en: 'That would be great! How about this weekend?',
      ro: 'Ar fi grozav! Ce ziceți de acest weekend?',
      de: 'Das wäre großartig! Wie wäre es mit diesem Wochenende?' },
    { ro: 'Sâmbătă la ora 11:00 ar fi perfect. Vă trimit adresa exactă.',
      en: "Saturday at 11:00 would be perfect. I'll send you the exact address.",
      de: 'Samstag um 11:00 Uhr wäre perfekt. Ich schicke Ihnen die genaue Adresse.' },
    { en: 'Perfect, see you Saturday. Thank you!',
      ro: 'Perfect, ne vedem sâmbătă. Mulțumesc!',
      de: 'Perfekt, bis Samstag. Vielen Dank!' },

    // ---- Chat: account demo, conversation 2 (buyer DE ↔ owner RO) ----
    { de: 'Guten Tag, ist die Villa in Băneasa noch verfügbar?',
      ro: 'Bună ziua, vila din Băneasa mai este disponibilă?',
      en: 'Good afternoon, is the villa in Băneasa still available?' },
    { ro: 'Bună ziua! Da, este disponibilă. Doriți să o cumpărați sau să o închiriați?',
      en: 'Good afternoon! Yes, it is available. Are you looking to buy or rent?',
      de: 'Guten Tag! Ja, sie ist verfügbar. Möchten Sie kaufen oder mieten?' },
    { de: 'Zum Kaufen. Können Sie mir weitere Fotos schicken?',
      ro: 'Pentru cumpărare. Îmi puteți trimite mai multe fotografii?',
      en: 'To buy. Could you send me more photos?' },
    { ro: 'Desigur, vă trimit imediat un album complet.',
      en: "Of course, I'll send you a full album right away.",
      de: 'Selbstverständlich, ich schicke Ihnen sofort ein komplettes Album.' },

    // ---- Chat: account demo, conversation 3 (buyer RO ↔ owner RO) ----
    { ro: 'Bună ziua, terenul de la Snagov mai este de vânzare?',
      en: 'Hello, is the plot in Snagov still for sale?',
      de: 'Guten Tag, ist das Grundstück in Snagov noch zu verkaufen?' },
    { ro: 'Da, este disponibil. Aveți nevoie de detalii despre utilități?',
      en: 'Yes, it is available. Do you need details about the utilities?',
      de: 'Ja, es ist verfügbar. Benötigen Sie Angaben zu den Versorgungsanschlüssen?' },
    { ro: 'Mulțumesc pentru informații, mă mai gândesc.',
      en: 'Thank you for the information, I will think about it.',
      de: 'Danke für die Informationen, ich überlege es mir noch.' },

    // ---- Chat: agency demo thread (source EN) ----
    { en: "Hello, I'm interested in the Floreasca loft. Is it still available?",
      ro: 'Bună, sunt interesat de loftul din Floreasca. Mai este disponibil?',
      de: 'Hallo, ich interessiere mich für das Loft in Floreasca. Ist es noch verfügbar?' },
    { en: 'Yes, the property is available. Would you like to schedule a viewing?',
      ro: 'Da, proprietatea este disponibilă. Doriți să programați o vizionare?',
      de: 'Ja, die Immobilie ist verfügbar. Möchten Sie eine Besichtigung vereinbaren?' },
    { en: 'That would be great! Can we do Saturday morning?',
      ro: 'Ar fi grozav! Putem sâmbătă dimineață?',
      de: 'Das wäre großartig! Geht es Samstagvormittag?' },
    { en: "Saturday at 10:00 works. I'll send you the exact address. See you then!",
      ro: 'Sâmbătă la ora 10:00 e bine. Vă trimit adresa exactă. Ne vedem atunci!',
      de: 'Samstag um 10:00 Uhr passt. Ich schicke Ihnen die genaue Adresse. Bis dann!' },

    // ---- Property-detail demo description ----
    { en: 'Bright, fully renovated loft in the heart of Floreasca. Floor-to-ceiling windows, an open-plan living area and a private terrace with an open view. Steps from parks, restaurants and the metro. Move-in ready, with secure underground parking included.',
      ro: 'Loft luminos, complet renovat, în inima cartierului Floreasca. Ferestre de la podea până la tavan, living open-space și o terasă privată cu vedere deschisă. La câțiva pași de parcuri, restaurante și metrou. Disponibil imediat, cu loc de parcare subteran securizat inclus.',
      de: 'Helles, vollständig renoviertes Loft im Herzen von Floreasca. Bodentiefe Fenster, ein offener Wohnbereich und eine private Terrasse mit freiem Blick. Nur wenige Schritte von Parks, Restaurants und der U-Bahn entfernt. Bezugsfertig, mit sicherem Tiefgaragenstellplatz.' },

    // ---- Reviews (demo, agency 1) ----
    { en: 'Communication could be faster but the result was great.',
      ro: 'Comunicarea ar putea fi mai rapidă, dar rezultatul a fost excelent.',
      de: 'Die Kommunikation könnte schneller sein, aber das Ergebnis war großartig.' },
    { en: 'Excellent service from start to finish.',
      ro: 'Serviciu excelent de la început până la sfârșit.',
      de: 'Ausgezeichneter Service von Anfang bis Ende.' },
    { en: 'Helped us find the perfect apartment quickly. Highly recommend.',
      ro: 'Ne-au ajutat să găsim rapid apartamentul perfect. Recomand cu căldură.',
      de: 'Sie haben uns geholfen, schnell die perfekte Wohnung zu finden. Sehr empfehlenswert.' },

    // ---- Agency bios (demo, agency 1) ----
    { en: 'Imobiro Pro is a Bucharest-based agency with a strong local portfolio, helping buyers, sellers, and investors across the region.',
      ro: 'Imobiro Pro este o agenție din București cu un portofoliu local solid, care ajută cumpărători, vânzători și investitori din întreaga regiune.',
      de: 'Imobiro Pro ist eine in Bukarest ansässige Agentur mit einem starken lokalen Portfolio, die Käufer, Verkäufer und Investoren in der gesamten Region unterstützt.' },
    { en: "Founded in 2014, Imobiro Pro has grown into one of Bucharest's trusted real estate agencies. The team handles residential and investment properties across the region, combining deep local market knowledge with a client-first approach to help buyers, sellers, landlords, and investors reach their goals.",
      ro: 'Fondată în 2014, Imobiro Pro a devenit una dintre agențiile imobiliare de încredere din București. Echipa gestionează proprietăți rezidențiale și de investiții din întreaga regiune, combinând o cunoaștere profundă a pieței locale cu o abordare orientată către client, pentru a ajuta cumpărători, vânzători, proprietari și investitori să își atingă obiectivele.',
      de: 'Imobiro Pro wurde 2014 gegründet und hat sich zu einer der vertrauenswürdigen Immobilienagenturen Bukarests entwickelt. Das Team betreut Wohn- und Anlageimmobilien in der gesamten Region und verbindet fundierte Kenntnisse des lokalen Marktes mit einem kundenorientierten Ansatz, um Käufern, Verkäufern, Vermietern und Investoren beim Erreichen ihrer Ziele zu helfen.' }
  ];

  // Reverse index: _index[lang][normKey] = rowIndex
  var _index = {};
  PHRASES.forEach(function (row, i) {
    for (var L in row) {
      if (!row.hasOwnProperty(L)) continue;
      (_index[L] = _index[L] || {})[_key(row[L])] = i;
    }
  });
  function _lookupRow(text, fromLang) {
    var k = _key(text);
    if (fromLang && _index[fromLang] && _index[fromLang][k] != null) return PHRASES[_index[fromLang][k]];
    for (var L in _index) { if (_index[L][k] != null) return PHRASES[_index[L][k]]; }
    return null;
  }

  // ── 3. Structured "<Type> in <Place>" generative pattern (EN source) ──
  function _titlePattern(text, toLang) {
    if (toLang === 'en') return null;
    var row = _lookupRow(text, 'en');
    if (row && row[toLang]) return row[toLang];
    var m = text.match(/^(.+?) in (.+)$/);            // "<Type> in <Place>"
    if (m) {
      var tRow = _lookupRow(m[1], 'en');
      var joiner = (toLang === 'ro') ? ' în ' : (toLang === 'de') ? ' in ' : ' in ';
      if (tRow && tRow[toLang]) return tRow[toLang] + joiner + m[2];
    }
    return null;
  }

  // ── 4. Provider stub — swap for real MT backend (see header). ──
  var _provider = function (text /*, toLang, fromLang */) { return text; };

  function translate(text, toLang, fromLang) {
    if (text == null) return text;
    text = String(text);
    toLang = toLang || (_curLang());
    if (!_norm(text)) return text;
    if (fromLang && fromLang === toLang) return text;

    var ov = (OVERRIDES[toLang] || {})[text];
    if (ov != null) return ov;

    var row = _lookupRow(text, fromLang);
    if (row) {
      if (row[toLang] != null) return row[toLang];           // curated translation
      // row exists but no target lang → if source==target text, return as-is
      if (fromLang && row[fromLang] != null && _key(row[fromLang]) === _key(text) && toLang === fromLang) return text;
    } else {
      var pat = _titlePattern(text, toLang);
      if (pat != null) return pat;
    }

    // Nothing curated. If we can't tell the source apart and target is the
    // legacy source (en), assume already in target.
    if (!fromLang && toLang === 'en') return text;

    var ck = toLang + '|' + (fromLang || '') + '|' + _key(text);
    if (Object.prototype.hasOwnProperty.call(_cache, ck)) return _cache[ck];
    var r = _provider(text, toLang, fromLang);
    if (r != null && r !== text) { _cache[ck] = r; _saveCache(); }
    return r == null ? text : r;
  }

  // ── Language display names, localized to the reader's language ──
  var LANG_NAMES = {
    ro: { ro: 'română', en: 'engleză', de: 'germană', hu: 'maghiară', it: 'italiană', fr: 'franceză' },
    en: { ro: 'Romanian', en: 'English', de: 'German', hu: 'Hungarian', it: 'Italian', fr: 'French' },
    de: { ro: 'Rumänisch', en: 'Englisch', de: 'Deutsch', hu: 'Ungarisch', it: 'Italienisch', fr: 'Französisch' },
    hu: { ro: 'román', en: 'angol', de: 'német', hu: 'magyar', it: 'olasz', fr: 'francia' },
    it: { ro: 'rumeno', en: 'inglese', de: 'tedesco', hu: 'ungherese', it: 'italiano', fr: 'francese' },
    fr: { ro: 'roumain', en: 'anglais', de: 'allemand', hu: 'hongrois', it: 'italien', fr: 'français' }
  };
  function langName(code, inLang) {
    inLang = inLang || (_curLang());
    return (LANG_NAMES[inLang] || LANG_NAMES.en)[code] || (LANG_NAMES.en[code] || code);
  }

  // ── Localized affordance labels ──
  var LABELS = {
    ro: { from: 'Tradus din', showOrig: 'Vezi originalul', showTrans: 'Vezi traducerea', auto: 'Tradus automat' },
    en: { from: 'Translated from', showOrig: 'Show original', showTrans: 'Show translation', auto: 'Translated automatically' },
    de: { from: 'Übersetzt aus', showOrig: 'Original anzeigen', showTrans: 'Übersetzung anzeigen', auto: 'Automatisch übersetzt' },
    hu: { from: 'Lefordítva erről:', showOrig: 'Eredeti megtekintése', showTrans: 'Fordítás megtekintése', auto: 'Automatikusan lefordítva' },
    it: { from: 'Tradotto da', showOrig: "Mostra l'originale", showTrans: 'Mostra la traduzione', auto: 'Tradotto automaticamente' },
    fr: { from: 'Traduit de', showOrig: "Voir l'original", showTrans: 'Voir la traduction', auto: 'Traduit automatiquement' }
  };
  function _lbl(readerLang) { return LABELS[readerLang] || LABELS.en; }

  /* tline(msg, readerLang)
   * msg = { side:'in'|'out', lang:'<src>', text:'<original>', time:'…' }
   * Returns:
   *   { display    — text to show in the bubble (translated if needed),
   *     translated — bool,
   *     toggle      — affordance <button> HTML ('' when not translated) }
   * Wrap your bubble in [data-ugc-bubble] and mark the text node
   * [data-ugc-text]; the lib's delegated handler flips orig/translation. */
  function tline(msg, readerLang) {
    readerLang = readerLang || (_curLang());
    var src = msg.lang || 'en';
    var orig = String(msg.text == null ? '' : msg.text);
    if (src === readerLang) return { display: orig, translated: false, toggle: '' };
    var trans = translate(orig, readerLang, src);
    if (trans == null || _key(trans) === _key(orig)) return { display: orig, translated: false, toggle: '' };
    var lbl = _lbl(readerLang);
    var fromName = langName(src, readerLang);
    var lblTrans = lbl.from + ' ' + fromName + ' · ' + lbl.showOrig;  // shown while translated
    var align = (msg.side === 'out') ? 'mr-1 text-right' : 'ml-1 text-left';
    var toggle =
      '<button type="button" data-ugc-toggle data-state="trans"' +
      ' data-orig="' + escAttr(orig) + '" data-trans="' + escAttr(trans) + '"' +
      ' data-lbl-trans="' + escAttr(lblTrans) + '" data-lbl-orig="' + escAttr(lbl.showTrans) + '"' +
      ' class="ugc-trans-toggle inline-flex items-center gap-0.5 text-[10px] leading-none text-[#9ca3af] hover:text-[#2563EB] mt-1 ' + align + '">' +
      '<span class="material-symbols-outlined" style="font-size:12px">translate</span>' +
      '<span data-ugc-toggle-label>' + esc(lblTrans) + '</span>' +
      '</button>';
    return { display: trans, translated: true, toggle: toggle };
  }

  // Delegated toggle handler (one for the whole page).
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-ugc-toggle]') : null;
    if (!btn) return;
    e.preventDefault();
    var wrap = btn.closest('[data-ugc-bubble]');
    var txtEl = wrap ? wrap.querySelector('[data-ugc-text]') : null;
    var lblEl = btn.querySelector('[data-ugc-toggle-label]');
    var showingTrans = btn.getAttribute('data-state') === 'trans';
    if (showingTrans) {
      if (txtEl) txtEl.textContent = btn.getAttribute('data-orig');
      if (lblEl) lblEl.textContent = btn.getAttribute('data-lbl-orig');
      btn.setAttribute('data-state', 'orig');
    } else {
      if (txtEl) txtEl.textContent = btn.getAttribute('data-trans');
      if (lblEl) lblEl.textContent = btn.getAttribute('data-lbl-trans');
      btn.setAttribute('data-state', 'trans');
    }
  });

  // ── DOM pass for static [data-ugc] content (source lang auto-detected) ──
  function translateRoot(root) {
    var lang = _curLang();
    (root || document).querySelectorAll('[data-ugc]').forEach(function (el) {
      if (el.getAttribute('data-ugc-orig') == null) el.setAttribute('data-ugc-orig', el.textContent.trim());
      var from = el.getAttribute('data-ugc-lang') || null;   // optional explicit source
      el.textContent = translate(el.getAttribute('data-ugc-orig'), lang, from);
    });
  }

  window.IMOBIROUGC = {
    translate: translate,
    translateRoot: translateRoot,
    tline: tline,
    langName: langName,
    label: function (readerLang) { return _lbl(readerLang); },
    esc: esc,
    escAttr: escAttr,
    setProvider: function (fn) { if (typeof fn === 'function') _provider = fn; },
    addPhrases: function (rows) {
      (rows || []).forEach(function (row) {
        var i = PHRASES.push(row) - 1;
        for (var L in row) { if (row.hasOwnProperty(L)) (_index[L] = _index[L] || {})[_key(row[L])] = i; }
      });
    },
    addOverrides: function (lang, map) { OVERRIDES[lang] = Object.assign(OVERRIDES[lang] || {}, map || {}); }
  };
  // Render-time convenience used inside card builders.
  window.tr = translate;

  window.addEventListener('imobiro:langchange', function () { try { translateRoot(document); } catch (e) {} });
  window.addEventListener('load', function () { try { translateRoot(document); } catch (e) {} });
})();
