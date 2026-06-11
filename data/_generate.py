#!/usr/bin/env python3
# Regenerates data/mock-data.js — the single shared mock database for imobiro.
# Deterministic (seeded) so output is stable across runs.
import json, random
random.seed(42)

# ---- Photo pools (reuse existing Unsplash IDs already used across the site) ----
APT_PHOTOS = [
    "1560448204-e02f11c3d0e2","1502672260266-1c1ef2d93688","1484154218962-a197022b5858",
    "1522708323590-d24dbb6b0267","1600596542815-ffad4c1539a9","1512917774080-9991f1c4c750",
    "1560448075-cbc16bb4af8e","1545324418-cc1a3fa10c00",
]
HOUSE_PHOTOS = [
    "1605276374104-dee2a0ed3cd6","1568605114967-8130f3a36994","1600585154340-be6161a56a0c",
    "1570129477492-45c003edd2be","1576941089067-2de3c901e126",
]
def photo_url(pid, w=600, h=400):
    return f"https://images.unsplash.com/photo-{pid}?w={w}&h={h}&fit=crop&q=80"

# ---- Cities: center coords + neighborhoods + price multiplier (€/m² base) ----
CITIES = {
    "Bucharest": {"lat":44.4378,"lng":26.0975,"county":"Bucharest","ppsqm":2400,
        "hoods":["Sector 1","Floreasca","Pipera","Băneasa","Militari","Berceni","Piața Victoriei","Sector 3","Drumul Taberei","Aviației"]},
    "Cluj-Napoca": {"lat":46.7712,"lng":23.6236,"county":"Cluj","ppsqm":2600,
        "hoods":["Centru","Mărăști","Mănăștur","Zorilor","Gheorgheni","Bună Ziua","Andrei Mureșanu"]},
    "Timișoara": {"lat":45.7489,"lng":21.2087,"county":"Timiș","ppsqm":1700,
        "hoods":["Cetate","Fabric","Iosefin","Dumbrăvița","Circumvalațiunii","Soarelui"]},
    "Brașov": {"lat":45.6579,"lng":25.6012,"county":"Brașov","ppsqm":1600,
        "hoods":["Centru","Răcădău","Bartolomeu","Schei","Astra","Tractorul"]},
    "Iași": {"lat":47.1585,"lng":27.6014,"county":"Iași","ppsqm":1500,
        "hoods":["Centru","Copou","Tătărași","Păcurari","Bucium","Nicolina"]},
    "Constanța": {"lat":44.1598,"lng":28.6348,"county":"Constanța","ppsqm":1800,
        "hoods":["Centru","Mamaia","Tomis Nord","Faleză Nord","Coiciu"]},
}

APT_SUBTYPES = ["studio","","penthouse","loft",""]
HOUSE_SUBTYPES = ["detached","semi-detached","villa","townhouse"]
ENERGY = ["A+","A","B","B","C","C","D"]
CONSTR = ["Reinforced Concrete","Brick","Prefabricated Panel","BCA Block"]
HEATING = ["Central (building)","Central (district)","Own boiler (gas)"]
ORIENT = ["North","South","East","West","South-East","North-West","South-West"]
STATUS = [None,None,None,"New","Price Drop","New"]

FIRST = ["Dan","Maria","Andrei","Cristina","Victor","Elena","Mihai","Ioana","Radu","Ana","George","Diana","Paul","Raluca","Alex"]
LAST = ["Ionescu","Pop","Marin","Dumitrescu","Stănescu","Popescu","Georgescu","Constantin","Florea","Munteanu","Dragomir","Barbu"]

AGENCIES = [
    {"name":"Imobiro Pro","city":"Bucharest"},
    {"name":"Luxury Estates RO","city":"Bucharest"},
    {"name":"City Realty","city":"Bucharest"},
    {"name":"Transilvania Imobiliare","city":"Cluj-Napoca"},
    {"name":"Vest Imobiliare","city":"Timișoara"},
    {"name":"Carpați Properties","city":"Brașov"},
    {"name":"Moldova Estate","city":"Iași"},
    {"name":"Litoral Real Estate","city":"Constanța"},
]
DEVELOPERS = [
    {"name":"Nordis Group","city":"Bucharest"},
    {"name":"One United Properties","city":"Bucharest"},
    {"name":"Transilvania Construct","city":"Cluj-Napoca"},
    {"name":"Iulius Development","city":"Timișoara"},
    {"name":"Maurer Imobiliare","city":"Brașov"},
]
COMPLEX_NAMES = ["Cosmopolis","Greenfield Residence","Park Lake","Riviera Luxury","Central Garden","Solaris Residence"]

def round_price(p):
    return int(round(p/1000.0))*1000

# ---------------- Build agents ----------------
agents = []
aid = 1
for i, ag in enumerate(AGENCIES):
    n_agents = random.randint(2,3)
    for _ in range(n_agents):
        fn = random.choice(FIRST); ln = random.choice(LAST)
        ascii_ln = ln.lower().replace('ă','a').replace('î','i').replace('â','a').replace('ș','s').replace('ț','t')
        title = random.choice(["Senior Sales Agent","Residential Specialist","Property Consultant","Commercial Agent","Broker"])
        specs = random.sample(["Residential","Luxury","Rentals","Commercial","New Builds","Investment"], k=2)
        agents.append({
            "id": aid,
            "name": f"{fn} {ln}",
            "initials": (fn[0]+ln[0]).upper(),
            "colorIdx": aid % 8,
            "agencyId": i+1,
            "agencyName": ag["name"],
            "city": ag["city"],
            "phone": f"+40 7{random.randint(10,39)} {random.randint(100,999)} {random.randint(100,999)}",
            "email": f"{fn.lower()}.{ascii_ln}@{ag['name'].split()[0].lower()}.ro",
            "photo": f"https://i.pravatar.cc/160?img={aid}",
            "rating": round(random.uniform(4.2,5.0),1),
            "reviews": random.randint(8,140),
            "listingsCount": 0, "listings": 0,  # filled later
            "title": title,
            "specialties": specs,
            "yearsActive": random.randint(2,15),
            "languages": ["Romanian"] + random.sample(["English","German","French","Hungarian","Italian"], k=random.randint(1,2)),
            "bio": f"{fn} is a {title.lower()} at {ag['name']}, focused on the {ag['city']} market with a track record across {specs[0].lower()} and {specs[1].lower()} properties.",
        })
        aid += 1

# ---------------- Build properties ----------------
properties = []
pid = 1
for city, cfg in CITIES.items():
    n = 10
    city_agents = [a for a in agents if a["city"] == city] or agents
    for _ in range(n):
        is_house = random.random() < 0.3
        ptype = "house" if is_house else "apartment"
        subtype = random.choice(HOUSE_SUBTYPES) if is_house else random.choice(APT_SUBTYPES)
        mode = "rent" if random.random() < 0.22 else "sale"
        if is_house:
            area = random.randint(120,360); rooms = random.randint(3,7)
        else:
            if subtype == "studio": area = random.randint(28,45); rooms = 1
            elif subtype == "penthouse": area = random.randint(140,240); rooms = random.randint(4,6)
            else: area = random.randint(45,130); rooms = random.randint(2,4)
        ppsqm = int(cfg["ppsqm"] * random.uniform(0.7,1.6))
        if mode == "sale":
            price = round_price(area * ppsqm)
        else:
            price = round_price(area * ppsqm * 0.004 / 50) * 50  # monthly-ish rent
            price = max(300, price)
        hood = random.choice(cfg["hoods"])
        lat = round(cfg["lat"] + random.uniform(-0.045,0.045), 4)
        lng = round(cfg["lng"] + random.uniform(-0.055,0.055), 4)
        ph_pool = HOUSE_PHOTOS if is_house else APT_PHOTOS
        chosen = random.sample(ph_pool, k=min(3,len(ph_pool)))
        agent = random.choice(city_agents)
        agency_id = agent["agencyId"]
        furnished = random.random() < 0.55
        bathrooms = max(1, rooms//2 + random.randint(0,1))
        total_floors = random.randint(2,3) if is_house else random.randint(4,14)
        floor = None if is_house else random.randint(0,total_floors)
        year = random.randint(1972,2024)
        status = random.choice(STATUS)
        if mode == "rent": pricestr = f"€{price:,}/mo"
        else: pricestr = f"€{price:,}"
        properties.append({
            "id": pid, "title": "", "city": city, "neighborhood": hood,
            "county": cfg["county"], "address": f"{hood}, {city}",
            "price": price, "priceNum": price, "priceStr": pricestr,
            "pricePerSqm": int(price/area) if mode=="sale" else None,
            "mode": mode, "type": ptype, "subtype": subtype,
            "area": area, "surfaceNum": area, "surfaceStr": f"{area} m²",
            "rooms": rooms, "bathrooms": bathrooms,
            "floor": floor, "totalFloors": total_floors,
            "lotSize": (random.randint(200,800) if is_house else None),
            "furnished": furnished,
            "parking": random.choice(["—","1 underground spot","Garage (1 car)","1 outdoor spot","2 underground spots"]),
            "balcony": random.choice(["—","Balcony","Terrace","Terrace (40 m²)"]),
            "garden": is_house and random.random()<0.7,
            "pool": random.random()<0.12,
            "elevator": (not is_house) and random.random()<0.7,
            "storage": random.random()<0.5,
            "ac": random.random()<0.55,
            "yearBuilt": year,
            "energyClass": random.choice(ENERGY),
            "construction": random.choice(CONSTR),
            "heating": random.choice(HEATING),
            "orientation": random.choice(ORIENT),
            "status": status,
            "lat": lat, "lng": lng,
            "agencyId": agency_id, "agentId": agent["id"],
            "listedDate": f"2026-{random.randint(1,6):02d}-{random.randint(1,28):02d}",
            "photo": photo_url(chosen[0],400,300),
            "photos": [photo_url(p,600,400) for p in chosen],
        })
        agent["listingsCount"] += 1; agent["listings"] += 1
        pid += 1

# ---- Titles ----
def make_title(p):
    base = {
        "studio":"Studio","penthouse":"Penthouse","loft":"Loft",
        "villa":"Villa","detached":"Detached House","semi-detached":"Semi-Detached House",
        "townhouse":"Townhouse",
    }.get(p["subtype"], "Apartment" if p["type"]=="apartment" else "House")
    if p["type"]=="apartment" and not p["subtype"]:
        base = f"{p['rooms']}-Room Apartment"
    return f"{base} in {p['neighborhood']}"
for p in properties:
    p["title"] = make_title(p)

# ---------------- Agencies (full objects) ----------------
SPECIALTIES = ["Residential","Luxury","New Builds","Rentals","Commercial","Land","Investment"]
agencies = []
for i, ag in enumerate(AGENCIES):
    listings = [p for p in properties if p["agencyId"]==i+1]
    team = [a for a in agents if a["agencyId"]==i+1]
    loc = f"{random.choice(CITIES[ag['city']]['hoods'])}, {ag['city']}"
    founded = random.randint(2005,2020)
    initials = "".join([w[0] for w in ag["name"].split()[:2]]).upper()
    agencies.append({
        "id": i+1, "name": ag["name"], "city": ag["city"], "colorIdx": i % 8,
        "initials": initials, "location": loc, "founded": founded,
        "description": f"{ag['name']} is a {ag['city']}-based agency with a strong local portfolio, helping buyers, sellers, and investors across the region.",
        "about": f"Founded in {founded}, {ag['name']} has grown into one of {ag['city']}'s trusted real estate agencies. The team handles residential and investment properties across the region, combining deep local market knowledge with a client-first approach to help buyers, sellers, landlords, and investors reach their goals.",
        "logo": f"https://ui-avatars.com/api/?name={ag['name'].replace(' ','+')}&background=2563EB&color=fff&size=128",
        "rating": round(sum(a["rating"] for a in team)/len(team),1) if team else 4.5,
        "reviews": sum(a["reviews"] for a in team),
        "listings": len(listings), "agents": len(team),
        "listingsCount": len(listings), "agentsCount": len(team),
        "specialties": random.sample(SPECIALTIES, k=3),
        "phone": f"+40 21 {random.randint(200,399)} {random.randint(1000,9999)}",
        "email": f"office@{ag['name'].split()[0].lower()}.ro",
        "address": loc,
        "website": f"{ag['name'].split()[0].lower()}.ro",
        "languages": ["Romanian"] + random.sample(["English","German","French","Hungarian"], k=random.randint(1,2)),
        "certifications": random.sample(["ANAI Licensed Agency","Romanian Real Estate Association","ISO 9001 Certified","Energy Audit Partner"], k=2),
        "verified": random.random()<0.7,
        "yearFounded": founded,
    })

# ---------------- Developers ----------------
developers = []
for i, dv in enumerate(DEVELOPERS):
    completed = random.randint(3,12); ongoing = random.randint(1,5)
    foundedd = random.randint(2000,2018)
    developers.append({
        "id": i+1, "name": dv["name"], "city": dv["city"], "colorIdx": i % 8,
        "initials": "".join([w[0] for w in dv["name"].split()[:2]]).upper(),
        "location": f"{random.choice(CITIES[dv['city']]['hoods'])}, {dv['city']}",
        "founded": foundedd,
        "description": f"{dv['name']} is a {dv['city']}-based developer specializing in residential and mixed-use projects across Romania.",
        "logo": f"https://ui-avatars.com/api/?name={dv['name'].replace(' ','+')}&background=2563EB&color=fff&size=128",
        "rating": round(random.uniform(4.0,5.0),1),
        "reviews": random.randint(20,200),
        "completed": completed, "ongoing": ongoing,
        "units": random.randint(400,3000),
        "projectsCount": completed+ongoing,
        "specialties": random.sample(["Residential","Mixed-Use","Luxury","Office","Eco / Green"], k=2),
        "phone": f"+40 21 {random.randint(200,399)} {random.randint(1000,9999)}",
        "email": f"contact@{dv['name'].split()[0].lower()}.ro",
        "verified": True,
        "yearFounded": foundedd,
    })

# ---------------- Complexes ----------------
complexes = []
for i, nm in enumerate(COMPLEX_NAMES):
    city = list(CITIES.keys())[i % len(CITIES)]
    cfg = CITIES[city]
    dev = developers[i % len(developers)]
    units = random.randint(40,400)
    pf = random.randint(int(cfg["ppsqm"]*0.8), int(cfg["ppsqm"]*1.3))
    complexes.append({
        "id": i+1, "name": nm, "city": city,
        "developerId": dev["id"], "developer": dev["name"],
        "address": f"{random.choice(cfg['hoods'])}, {city}",
        "lat": round(cfg["lat"]+random.uniform(-0.03,0.03),4),
        "lng": round(cfg["lng"]+random.uniform(-0.03,0.03),4),
        "units": units, "available": random.randint(5, units//2),
        "priceFrom": round_price(38*pf), "pricePerSqm": pf,
        "status": random.choice(["In Construction","Completed","Pre-Launch"]),
        "completion": f"Q{random.randint(1,4)} {random.randint(2026,2028)}",
        "photo": photo_url(random.choice(APT_PHOTOS),800,500),
        "photos": [photo_url(p,800,500) for p in random.sample(APT_PHOTOS,4)],
        "amenities": random.sample(["Parking","Gym","Pool","Playground","24/7 Security","Green Areas","Retail","Bike Storage"], k=5),
    })

# ---------------- Reviews (per agency) ----------------
REVIEW_TEXTS = [
    "Very professional and responsive throughout the whole process.",
    "Helped us find the perfect apartment quickly. Highly recommend.",
    "Good experience overall, smooth transaction.",
    "Knowledgeable agents, fair pricing, no hidden surprises.",
    "Communication could be faster but the result was great.",
    "Excellent service from start to finish.",
]
reviews = []
rid = 1
for ag in agencies:
    for _ in range(random.randint(2,5)):
        reviews.append({
            "id": rid, "agencyId": ag["id"],
            "author": f"{random.choice(FIRST)} {random.choice(LAST)[0]}.",
            "rating": random.randint(3,5),
            "date": f"2026-{random.randint(1,6):02d}-{random.randint(1,28):02d}",
            "text": random.choice(REVIEW_TEXTS),
            "verified": random.random()<0.6,
        })
        rid += 1

DB = {
    "properties": properties,
    "agencies": agencies,
    "agents": agents,
    "developers": developers,
    "complexes": complexes,
    "reviews": reviews,
}

# ---------------- Emit JS ----------------
header = """/* ============================================================
 * imobiro — SHARED MOCK DATABASE  (single source of truth)
 * Auto-generated by data/_generate.py — DO NOT edit by hand;
 * edit the generator and re-run:  python3 data/_generate.py
 *
 * Exposes window.IMOBIRO with the raw data + per-page "views"
 * that return records pre-shaped for each page's existing code.
 * ============================================================ */
(function (global) {
  var DB = """
api = """;

  function fmt(n){ return '€' + Number(n).toLocaleString('en-US'); }
  function cap(s){ return s ? s.charAt(0).toUpperCase()+s.slice(1) : s; }

  var byId = function(arr){ var m={}; arr.forEach(function(x){ m[x.id]=x; }); return m; };
  var P = byId(DB.properties), AG = byId(DB.agencies), AGT = byId(DB.agents),
      DV = byId(DB.developers), CX = byId(DB.complexes);

  var IMOBIRO = {
    raw: DB,
    properties: DB.properties,
    agencies: DB.agencies,
    agents: DB.agents,
    developers: DB.developers,
    complexes: DB.complexes,
    reviews: DB.reviews,

    propertyById: function(id){ return P[id]; },
    agencyById:   function(id){ return AG[id]; },
    agentById:    function(id){ return AGT[id]; },
    developerById:function(id){ return DV[id]; },
    complexById:  function(id){ return CX[id]; },

    listingsByAgency: function(id){ return DB.properties.filter(function(p){ return p.agencyId==id; }); },
    listingsByAgent:  function(id){ return DB.properties.filter(function(p){ return p.agentId==id; }); },
    agentsByAgency:   function(id){ return DB.agents.filter(function(a){ return a.agencyId==id; }); },
    reviewsByAgency:  function(id){ return DB.reviews.filter(function(r){ return r.agencyId==id; }); },
    complexesByDeveloper: function(id){ return DB.complexes.filter(function(c){ return c.developerId==id; }); },

    /* View for search_page + homepage (their `PROPERTIES` array shape) */
    searchView: DB.properties.map(function(p){
      return {
        id:p.id, title:p.title, price:p.priceStr, priceNum:p.priceNum,
        rooms:p.rooms, surface:p.surfaceStr, surfaceNum:p.surfaceNum,
        type:p.type, subtype:p.subtype, furnished:p.furnished, mode:p.mode,
        address:p.address, city:p.city, lng:p.lng, lat:p.lat,
        photo:p.photo, photos:p.photos, agencyId:p.agencyId, agentId:p.agentId,
        status:p.status, bathrooms:p.bathrooms, energyClass:p.energyClass,
        yearBuilt:p.yearBuilt, pricePerSqm:p.pricePerSqm,
        floor:p.floor, totalFloors:p.totalFloors, balcony:p.balcony,
        parking:p.parking, lotSize:p.lotSize, garden:p.garden, elevator:p.elevator
      };
    }),

    /* View for compare page (its `ALL_PROPERTIES` object, capitalized labels) */
    compareView: (function(){
      var o={};
      DB.properties.forEach(function(p){
        o[p.id]={
          id:p.id, title:p.title, address:p.address, price:p.price,
          pricePerSqm:p.pricePerSqm, status:p.status,
          mode:cap(p.mode), type:cap(p.type), subtype:cap(p.subtype||'Standard'),
          area:p.area, rooms:p.rooms, bathrooms:p.bathrooms,
          floor:p.floor, totalFloors:p.totalFloors, lotSize:p.lotSize,
          furnished:p.furnished?'Yes':'No', parking:p.parking, balcony:p.balcony,
          garden:p.garden, pool:p.pool, elevator:p.elevator, storage:p.storage, ac:p.ac,
          yearBuilt:p.yearBuilt, energyClass:p.energyClass, construction:p.construction,
          heating:p.heating, orientation:p.orientation,
          agency:(AG[p.agencyId]||{}).name, agent:(AGT[p.agentId]||{}).name,
          listedDate:p.listedDate, lng:p.lng, lat:p.lat, photos:p.photos
        };
      });
      return o;
    })(),

    /* View for ImobiroSearchMobile (its `properties` array shape: numeric price, coords:[lng,lat], badge, extras) */
    mobileSearchView: DB.properties.map(function(p){
      var badge = p.status==='New' ? {type:'new',label:'New'}
                : p.status==='Price Drop' ? {type:'drop',label:'Price Drop'}
                : p.mode==='rent' ? {type:'rent',label:'For Rent'} : null;
      var extras=[];
      if(p.balcony && p.balcony!=='—') extras.push(p.balcony.split(' ')[0]);
      if(p.garden) extras.push('Garden');
      if(p.parking && p.parking!=='—'){ var m=String(p.parking).match(/\d+/); extras.push(m? m[0]+' spot':'Parking'); }
      if(!extras.length) extras.push(p.furnished?'Furnished':'Unfurnished');
      return {
        id:p.id, title:p.title, price:p.priceNum, type:p.type, rooms:p.rooms, baths:p.bathrooms,
        area:p.area,
        floor: p.type==='house' ? ('P+'+Math.max(1,(p.totalFloors||2)-1)) : ((p.floor!=null?p.floor:'-')+'/'+(p.totalFloors||'-')),
        location:p.address, badge:badge, extras:extras, img:p.photo, coords:[p.lng,p.lat],
        /* compatibility fields for filter/marker code paths */
        priceNum:p.priceNum, surfaceNum:p.area, surface:p.surfaceStr, mode:p.mode,
        subtype:p.subtype, furnished:p.furnished, address:p.address, photo:p.photo, lat:p.lat, lng:p.lng
      };
    }),

    /* Listing card shape (used by agency_detail ALL_LISTINGS + agent_detail AGENT_LISTINGS) */
    listingCard: function(p){
      return { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr,
               rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type };
    },
    /* Objects keyed by agency/agent id -> arrays (shapes the detail pages expect) */
    listingCardsByAgency: (function(){ var o={}; DB.properties.forEach(function(p){ (o[p.agencyId]=o[p.agencyId]||[]).push(
        { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr, rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type }); }); return o; })(),
    listingCardsByAgent: (function(){ var o={}; DB.properties.forEach(function(p){ (o[p.agentId]=o[p.agentId]||[]).push(
        { id:p.id, title:p.title, mode:p.mode, price:p.priceStr, surface:p.surfaceStr, rooms:p.rooms, bathrooms:p.bathrooms, address:p.address, photo:p.photo, type:p.type }); }); return o; })(),
    agentCardsByAgency: (function(){ var o={}; DB.agents.forEach(function(a){ (o[a.agencyId]=o[a.agencyId]||[]).push(
        { id:a.id, name:a.name, initials:a.initials, title:a.title, listings:a.listingsCount, phone:a.phone, email:a.email, colorIdx:a.colorIdx }); }); return o; })(),
    reviewsMap: (function(){ var o={}; DB.reviews.forEach(function(r){ (o[r.agencyId]=o[r.agencyId]||[]).push(r); }); return o; })(),

    fmt: fmt
  };

  global.IMOBIRO = IMOBIRO;
  /* Back-compat globals some pages reference directly */
  if (!global.PROPERTIES_DATA) global.PROPERTIES_DATA = IMOBIRO.searchView;
})(typeof window !== 'undefined' ? window : this);
"""

with open("data/mock-data.js","w",encoding="utf-8") as f:
    f.write(header)
    f.write(json.dumps(DB, ensure_ascii=False, indent=2))
    f.write(api)

print("Wrote data/mock-data.js")
print("Properties:", len(properties), "| Agencies:", len(agencies),
      "| Agents:", len(agents), "| Developers:", len(developers),
      "| Complexes:", len(complexes), "| Reviews:", len(reviews))
from collections import Counter
print("By city:", dict(Counter(p["city"] for p in properties)))
print("By mode:", dict(Counter(p["mode"] for p in properties)))
print("By type:", dict(Counter(p["type"] for p in properties)))
