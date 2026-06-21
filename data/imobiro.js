/* ============================================================
 * imobiro — DATA ACCESS LAYER  ("the doorway")
 *
 * Every page talks to window.IMOBIRO, never to the raw data.
 * Today the data comes from the fake per-type files
 *   (data/properties.js, agencies.js, agents.js, developers.js,
 *    data/complexes.js, reviews.js)  →  window.ImobiroData
 *
 * ▶ TO GO LIVE: this is the ONLY file you change. Replace the line
 *   `var DATA = global.ImobiroData ...` below with data fetched from
 *   your real backend (Firestore / API) and keep the same method
 *   names. The 25+ pages keep working unchanged.
 * ============================================================ */
(function (global) {
  var DATA = global.ImobiroData || {};
  // Defensive defaults so a page that forgot to include a file still loads.
  var DB = {
    properties:  DATA.properties  || [],
    agencies:    DATA.agencies    || [],
    agents:      DATA.agents      || [],
    developers:  DATA.developers  || [],
    complexes:   DATA.complexes   || [],
    reviews:     DATA.reviews     || []
  };

  function fmt(n){ return '€' + Number(n).toLocaleString('en-US'); }
  function cap(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function byId(arr){ var m = {}; arr.forEach(function (x){ m[x.id] = x; }); return m; }

  var P  = byId(DB.properties), AG = byId(DB.agencies), AGT = byId(DB.agents),
      DV = byId(DB.developers), CX = byId(DB.complexes);

  var IMOBIRO = {
    raw: DB,
    properties: DB.properties,
    agencies:   DB.agencies,
    agents:     DB.agents,
    developers: DB.developers,
    complexes:  DB.complexes,
    reviews:    DB.reviews,

    /* ---- lookups by id ---- */
    propertyById:  function (id){ return P[id]; },
    agencyById:    function (id){ return AG[id]; },
    agentById:     function (id){ return AGT[id]; },
    developerById: function (id){ return DV[id]; },
    complexById:   function (id){ return CX[id]; },

    /* ---- relationships ---- */
    listingsByAgency:     function (id){ return DB.properties.filter(function (p){ return p.agencyId == id; }); },
    listingsByAgent:      function (id){ return DB.properties.filter(function (p){ return p.agentId == id; }); },
    agentsByAgency:       function (id){ return DB.agents.filter(function (a){ return a.agencyId == id; }); },
    reviewsByAgency:      function (id){ return DB.reviews.filter(function (r){ return r.agencyId == id; }); },
    complexesByDeveloper: function (id){ return DB.complexes.filter(function (c){ return c.devId == id; }); },

    /* ---- per-page VIEWS (records pre-shaped for each page's existing code) ---- */

    /* search_page + homepage `PROPERTIES` */
    searchView: DB.properties.map(function (p){
      return {
        id:p.id, title:p.title, price:p.priceStr, priceNum:p.priceNum,
        rooms:p.rooms, surface:p.surfaceStr, surfaceNum:p.surfaceNum,
        type:p.type, subtype:p.subtype, furnished:p.furnished, mode:p.mode,
        address:p.address, city:p.city, lng:p.lng, lat:p.lat,
        photo:p.photo, photos:p.photos, agencyId:p.agencyId, agentId:p.agentId,
        status:p.status, bathrooms:p.bathrooms, energyClass:p.energyClass,
        yearBuilt:p.yearBuilt, pricePerSqm:p.pricePerSqm,
        floor:p.floor, totalFloors:p.totalFloors, balcony:p.balcony,
        parking:p.parking, lotSize:p.lotSize, garden:p.garden, elevator:p.elevator,
        // Fields the search-page filters rely on (county, orientation, build, extras)
        county:p.county, orientation:p.orientation, construction:p.construction,
        heating:p.heating, ac:p.ac, storage:p.storage, pool:p.pool,
        // Trust/transparency layer (trust.js) + "date posted" on cards
        listedDate:p.listedDate, commission:p.commission, owner:p.owner, verified:p.verified,
        // Pet-friendly (honour real field; else deterministic ~66% for the mock)
        petFriendly: (p.petFriendly != null ? p.petFriendly : ((p.id * 5) % 3 !== 0))
      };
    }),

    /* compare page `ALL_PROPERTIES` (object, capitalized labels) */
    compareView: (function (){
      var o = {};
      DB.properties.forEach(function (p){
        o[p.id] = {
          id:p.id, title:p.title, address:p.address, price:p.price,
          pricePerSqm:p.pricePerSqm, status:p.status,
          mode:cap(p.mode), type:cap(p.type), subtype:cap(p.subtype || 'Standard'),
          area:p.area, rooms:p.rooms, bathrooms:p.bathrooms,
          floor:p.floor, totalFloors:p.totalFloors, lotSize:p.lotSize,
          furnished:p.furnished ? 'Yes' : 'No', parking:p.parking, balcony:p.balcony,
          garden:p.garden, pool:p.pool, elevator:p.elevator, storage:p.storage, ac:p.ac,
          yearBuilt:p.yearBuilt, energyClass:p.energyClass, construction:p.construction,
          heating:p.heating, orientation:p.orientation,
          agency:(AG[p.agencyId] || {}).name, agent:(AGT[p.agentId] || {}).name,
          listedDate:p.listedDate, lng:p.lng, lat:p.lat, photos:p.photos
        };
      });
      return o;
    })(),

    /* ImobiroSearchMobile `properties` (numeric price, coords:[lng,lat], badge, extras) */
    mobileSearchView: DB.properties.map(function (p){
      var badge = p.status === 'New' ? {type:'new', label:'New'}
                : p.status === 'Price Drop' ? {type:'drop', label:'Price Drop'}
                : p.mode === 'rent' ? {type:'rent', label:'For Rent'} : null;
      var extras = [];
      if (p.balcony && p.balcony !== '—') extras.push(p.balcony.split(' ')[0]);
      if (p.garden) extras.push('Garden');
      if (p.parking && p.parking !== '—') { var m = String(p.parking).match(/\d+/); extras.push(m ? m[0] + ' spot' : 'Parking'); }
      if (!extras.length) extras.push(p.furnished ? 'Furnished' : 'Unfurnished');
      return {
        id:p.id, title:p.title, price:p.priceNum, type:p.type, rooms:p.rooms, baths:p.bathrooms,
        area:p.area,
        floor: p.type === 'house' ? ('P+' + Math.max(1, (p.totalFloors || 2) - 1)) : ((p.floor != null ? p.floor : '-') + '/' + (p.totalFloors || '-')),
        location:p.address, badge:badge, extras:extras, img:p.photo, coords:[p.lng, p.lat],
        priceNum:p.priceNum, surfaceNum:p.area, surface:p.surfaceStr, mode:p.mode,
        subtype:p.subtype, furnished:p.furnished, address:p.address, photo:p.photo, lat:p.lat, lng:p.lng
      };
    }),

    /* listing-card shapes for agency_detail / agent_detail */
    listingCard: function (p){
      return { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr,
               rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type };
    },
    listingCardsByAgency: (function (){ var o={}; DB.properties.forEach(function (p){ (o[p.agencyId]=o[p.agencyId]||[]).push(
        { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr, rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type }); }); return o; })(),
    listingCardsByAgent: (function (){ var o={}; DB.properties.forEach(function (p){ (o[p.agentId]=o[p.agentId]||[]).push(
        { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr, rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type }); }); return o; })(),
    agentCardsByAgency: (function (){ var o={}; DB.agents.forEach(function (a){ (o[a.agencyId]=o[a.agencyId]||[]).push(
        { id:a.id, name:a.name, initials:a.initials, title:a.title, listings:a.listingsCount, phone:a.phone, email:a.email, colorIdx:a.colorIdx }); }); return o; })(),
    reviewsMap: (function (){ var o={}; DB.reviews.forEach(function (r){ (o[r.agencyId]=o[r.agencyId]||[]).push(r); }); return o; })(),

    /* developer_detail `PROJECTS` (object keyed by developer id -> their complexes) */
    projectsByDeveloper: (function (){ var o={}; DB.complexes.forEach(function (c){ (o[c.devId]=o[c.devId]||[]).push(c); }); return o; })(),

    fmt: fmt
  };

  global.IMOBIRO = IMOBIRO;
  /* Back-compat globals some pages reference directly */
  if (!global.PROPERTIES_DATA) global.PROPERTIES_DATA = IMOBIRO.searchView;
})(typeof window !== 'undefined' ? window : this);
