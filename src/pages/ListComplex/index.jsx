import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import MapContainer from '@/components/common/MapContainer';

const ROMANIAN_COUNTIES = ['Alba','Arad','Argeș','Bacău','Bihor','Bistrița-Năsăud','Botoșani','Brăila','Brașov','București','Buzău','Călărași','Cluj','Constanța','Covasna','Dâmbovița','Dolj','Galați','Giurgiu','Gorj','Harghita','Hunedoara','Ialomița','Iași','Ilfov','Maramureș','Mehedinți','Mureș','Neamț','Olt','Prahova','Sălaj','Satu Mare','Sibiu','Suceava','Teleorman','Timiș','Tulcea','Vâlcea','Vaslui','Vrancea'];

const SECTIONS = [
  { id: 1, label: 'Project basics' },
  { id: 2, label: 'Location & nearby' },
  { id: 3, label: 'Status & timeline' },
  { id: 4, label: 'Unit types' },
  { id: 5, label: 'Pricing & offers' },
  { id: 6, label: 'Energy & finishes' },
  { id: 7, label: 'Amenities & highlights' },
  { id: 8, label: 'Media' },
  { id: 9, label: 'Description' },
  { id: 10, label: 'Contact & publish' },
];

function Pill({ label, active, icon, onClick }) {
  return (
    <button type="button" onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${active ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-400'}`}
    >
      {icon && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{icon}</span>}
      {label}
    </button>
  );
}

function FieldLabel({ children }) {
  return <label className="block text-[11px] font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">{children}</label>;
}

function TextInput({ id, placeholder, value, onChange, type = 'text', className = '' }) {
  return (
    <input id={id} type={type} placeholder={placeholder} value={value} onChange={onChange}
      className={`w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 dark:focus:border-[#737373] ${className}`}
    />
  );
}

function SelectInput({ id, value, onChange, children }) {
  return (
    <select id={id} value={value} onChange={onChange}
      className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 appearance-none"
    >{children}</select>
  );
}

function Card({ children, className = '' }) {
  return (
    <div className={`bg-white dark:bg-surface-dark border border-gray-200 dark:border-[#222] rounded-xl p-6 space-y-6 ${className}`}>
      {children}
    </div>
  );
}

function SectionHeader({ num, title, sub }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        <span className="text-primary font-extrabold">{num}</span>. {title}
      </h2>
      {sub && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function toggleSet(set, val) {
  const next = new Set(set);
  if (next.has(val)) next.delete(val); else next.add(val);
  return next;
}

export default function ListComplex() {
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeSection, setActiveSection] = useState(1);

  // Section 1
  const [complexName, setComplexName] = useState('');
  const [complexType, setComplexType] = useState('');
  const [kind, setKind] = useState('');
  const [subtypes, setSubtypes] = useState(new Set());

  // Section 2
  const [county, setCounty] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [pois, setPois] = useState([]);

  // Section 3
  const [status, setStatus] = useState('');
  const [handoverQ, setHandoverQ] = useState('');
  const [handoverY, setHandoverY] = useState('');
  const [progressPct, setProgressPct] = useState('');
  const [totalUnits, setTotalUnits] = useState('');
  const [availUnits, setAvailUnits] = useState('');
  const [floors, setFloors] = useState('');
  const [buildings, setBuildings] = useState('');

  // Section 4
  const [units, setUnits] = useState([{ label: '', rooms: '', baths: '', sqFrom: '', sqTo: '', priceFrom: '', priceTo: '', count: '', avail: '' }]);

  // Section 5
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [ppsm, setPpsm] = useState('');
  const [vat, setVat] = useState('');
  const [offers, setOffers] = useState(new Set());

  // Section 6
  const [energy, setEnergy] = useState('');
  const [finishes, setFinishes] = useState(new Set());
  const [material, setMaterial] = useState(new Set());
  const [heating, setHeating] = useState(new Set());

  // Section 7
  const [amenities, setAmenities] = useState(new Set());
  const [highlights, setHighlights] = useState(['']);

  // Section 8
  const [gallery, setGallery] = useState([]);
  const galleryRef = useRef();

  // Section 9
  const [description, setDescription] = useState('');

  // Section 10
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [salesOffice, setSalesOffice] = useState('');

  const completeness = Math.round([
    complexName, complexType, kind, county, city, address, status, totalUnits, description, contactName
  ].filter(Boolean).length / 10 * 100);

  function handleAddUnit() {
    setUnits(u => [...u, { label: '', rooms: '', baths: '', sqFrom: '', sqTo: '', priceFrom: '', priceTo: '', count: '', avail: '' }]);
  }
  function handleUnitChange(i, field, val) {
    setUnits(u => u.map((row, idx) => idx === i ? { ...row, [field]: val } : row));
  }
  function handleRemoveUnit(i) {
    setUnits(u => u.filter((_, idx) => idx !== i));
  }
  function handleAddPoi() {
    setPois(p => [...p, { icon: 'place', label: '' }]);
  }
  function handlePoiChange(i, val) {
    setPois(p => p.map((item, idx) => idx === i ? { ...item, label: val } : item));
  }
  function handleGalleryPick(e) {
    const files = Array.from(e.target.files);
    const urls = files.map(f => URL.createObjectURL(f));
    setGallery(g => [...g, ...urls]);
  }

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black px-4">
      <div className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-5">
          <span className="material-symbols-outlined text-emerald-600" style={{ fontSize: 36 }}>check_circle</span>
        </div>
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">Submitted for review</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Your residential complex has been sent for moderation. You can track it in your developer dashboard.</p>
        <div className="flex flex-col gap-2">
          <Link to="/account" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-lg text-sm font-bold transition">Go to dashboard</Link>
          <button onClick={() => setSubmitted(false)} className="text-xs text-gray-400 hover:text-primary transition">Keep editing</button>
        </div>
      </div>
    </div>
  );

  if (!loggedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-white/80 dark:bg-black/85 px-6">
      <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-[#222] rounded-xl p-8 max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>apartment</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Developer access required</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Listing a residential complex is available to signed-in developer accounts only.</p>
        <div className="flex flex-col gap-2">
          <Link to="/login" className="px-5 py-2.5 rounded-lg text-sm font-bold bg-primary hover:bg-primary-dark text-white transition">Sign in</Link>
          <Link to="/register" className="px-5 py-2.5 rounded-lg text-sm font-bold border border-gray-300 dark:border-[#333] text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary transition">Create a developer account</Link>
          <button onClick={() => setLoggedIn(true)} className="text-xs text-gray-400 hover:text-primary mt-1 transition">Continue as developer (demo)</button>
        </div>
      </div>
    </div>
  );

  return (
    <Layout noFooter>
      <div className="flex gap-10 max-w-[1440px] mx-auto px-6 py-12">
        {/* Sidebar progress nav */}
        <aside className="hidden md:block w-52 shrink-0">
          <nav className="sticky top-24">
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-widest mb-3">Form progress</p>
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{completeness}%</span>
                <span className="text-[10px] text-gray-400">{completeness === 0 ? 'Not started' : completeness < 50 ? 'In progress' : 'Almost done'}</span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 dark:bg-[#222] rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${completeness}%` }} />
              </div>
            </div>
            <div className="relative">
              <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-gray-200 dark:bg-[#222]" />
              <div className="space-y-0.5">
                {SECTIONS.map(s => {
                  const done = s.id < activeSection;
                  const active = s.id === activeSection;
                  return (
                    <button key={s.id} onClick={() => setActiveSection(s.id)}
                      className="flex items-center gap-3 w-full text-left py-1.5 px-0"
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 z-10 transition ${active ? 'bg-primary border-primary text-white' : done ? 'bg-primary border-primary text-white' : 'bg-white dark:bg-black border-gray-300 dark:border-[#444] text-gray-400'}`}>
                        {done ? <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check</span> : s.id}
                      </div>
                      <span className={`text-xs transition ${active ? 'font-semibold text-gray-900 dark:text-white' : done ? 'text-gray-400 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'}`}>{s.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </aside>

        {/* Main form */}
        <main className="flex-1 min-w-0 space-y-14">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">List a residential complex</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Publish your development to thousands of buyers.</p>
          </div>

          {/* Section 1 — Project basics */}
          <section id="section-1" className="space-y-5 scroll-mt-28">
            <SectionHeader num={1} title="Project basics" sub="Name, developer and the kind of homes offered." />
            <Card>
              {/* Developer badge */}
              <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0">D</div>
                <div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Listing as</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1">
                    Your company
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 16 }}>verified</span>
                  </p>
                </div>
              </div>

              <div>
                <FieldLabel>Complex name</FieldLabel>
                <TextInput placeholder="e.g. Greenfield Residence" value={complexName} onChange={e => setComplexName(e.target.value)} />
              </div>

              <div>
                <FieldLabel>Complex type</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['Residential', 'Mixed-use', 'Gated community', 'High-rise', 'Low-rise'].map(t => (
                    <Pill key={t} label={t} active={complexType === t} onClick={() => setComplexType(t)} />
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>Property kind in this complex</FieldLabel>
                <div className="flex flex-wrap gap-2 mb-3">
                  {['Apartments', 'Houses'].map(k => (
                    <Pill key={k} label={k} active={kind === k} onClick={() => setKind(k)} />
                  ))}
                </div>
                {kind === 'Apartments' && (
                  <div>
                    <FieldLabel>Apartment subtype</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {[['Studio','single_bed'],['Penthouse','roofing'],['Loft','stairs'],['Maisonette','view_cozy'],['Standard','apartment']].map(([label, icon]) => (
                        <Pill key={label} label={label} icon={icon} active={subtypes.has(label)} onClick={() => setSubtypes(s => toggleSet(s, label))} />
                      ))}
                    </div>
                  </div>
                )}
                {kind === 'Houses' && (
                  <div>
                    <FieldLabel>House subtype</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {[['Individual','house'],['Villa','roofing'],['Duplex','vertical_split'],['Rowhouse','view_stream'],['Townhouse','holiday_village']].map(([label, icon]) => (
                        <Pill key={label} label={label} icon={icon} active={subtypes.has(label)} onClick={() => setSubtypes(s => toggleSet(s, label))} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </section>

          {/* Section 2 — Location */}
          <section id="section-2" className="space-y-5 scroll-mt-28">
            <SectionHeader num={2} title="Location & nearby" sub="Where the development is and what surrounds it." />
            <Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FieldLabel>County</FieldLabel>
                  <div className="relative">
                    <SelectInput value={county} onChange={e => setCounty(e.target.value)}>
                      <option value="">Select county…</option>
                      {ROMANIAN_COUNTIES.map(c => <option key={c}>{c}</option>)}
                    </SelectInput>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" style={{ fontSize: 16 }}>expand_more</span>
                  </div>
                </div>
                <div>
                  <FieldLabel>City / town</FieldLabel>
                  <TextInput placeholder="e.g. Bucharest" value={city} onChange={e => setCity(e.target.value)} />
                </div>
              </div>

              <div>
                <FieldLabel>Address</FieldLabel>
                <TextInput placeholder="Street, number, sector / area" value={address} onChange={e => setAddress(e.target.value)} />
              </div>

              <div>
                <FieldLabel>Confirm location on map</FieldLabel>
                <div className="w-full h-56 rounded-xl overflow-hidden">
                  <MapContainer center={[parseFloat(lng) || 26.1006, parseFloat(lat) || 44.4426]} zoom={13} />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <FieldLabel>Latitude</FieldLabel>
                    <TextInput placeholder="e.g. 44.4426" value={lat} onChange={e => setLat(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Longitude</FieldLabel>
                    <TextInput placeholder="e.g. 26.1006" value={lng} onChange={e => setLng(e.target.value)} />
                  </div>
                </div>
                {!locationConfirmed ? (
                  <button type="button" onClick={() => setLocationConfirmed(true)}
                    className="mt-2 text-xs font-bold px-3 py-1.5 rounded-lg border border-gray-300 dark:border-[#333] text-gray-500 dark:text-gray-400 flex items-center gap-1 transition hover:border-primary hover:text-primary"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 15 }}>check_circle</span>
                    Confirm location
                  </button>
                ) : (
                  <div className="flex items-center gap-3 bg-emerald-500/5 border border-emerald-500/30 rounded-xl px-4 py-3 mt-2">
                    <span className="material-symbols-outlined text-emerald-600" style={{ fontSize: 20 }}>check_circle</span>
                    <div className="flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">Location confirmed</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{address || '—'}</p>
                    </div>
                    <button type="button" onClick={() => setLocationConfirmed(false)} className="text-xs font-semibold text-primary flex items-center gap-1">
                      <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit</span>Edit
                    </button>
                  </div>
                )}
              </div>

              <div>
                <FieldLabel>Highlight nearby amenities</FieldLabel>
                <p className="text-[11px] text-gray-400 dark:text-gray-600 -mt-1 mb-3">Tell buyers what matters around the complex — schools, transport, parks, shopping…</p>
                <div className="space-y-2">
                  {pois.map((poi, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 16 }}>place</span>
                      <TextInput placeholder="e.g. 5 min walk to metro" value={poi.label} onChange={e => handlePoiChange(i, e.target.value)} className="flex-1" />
                      <button type="button" onClick={() => setPois(p => p.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">
                        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={handleAddPoi} className="mt-2 text-xs font-semibold text-primary flex items-center gap-1 hover:underline">
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>Add nearby amenity
                </button>
              </div>
            </Card>
          </section>

          {/* Section 3 — Status & timeline */}
          <section id="section-3" className="space-y-5 scroll-mt-28">
            <SectionHeader num={3} title="Status & timeline" sub="Construction stage, handover and project size." />
            <Card>
              <div>
                <FieldLabel>Construction status</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['Planned', 'Under construction', 'Completed'].map(s => (
                    <Pill key={s} label={s} active={status === s} onClick={() => setStatus(s)} />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FieldLabel>Handover quarter</FieldLabel>
                  <div className="relative">
                    <SelectInput value={handoverQ} onChange={e => setHandoverQ(e.target.value)}>
                      <option value="">—</option>
                      {['Q1','Q2','Q3','Q4'].map(q => <option key={q}>{q}</option>)}
                    </SelectInput>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" style={{ fontSize: 16 }}>expand_more</span>
                  </div>
                </div>
                <div>
                  <FieldLabel>Handover year</FieldLabel>
                  <div className="relative">
                    <SelectInput value={handoverY} onChange={e => setHandoverY(e.target.value)}>
                      <option value="">—</option>
                      {[2024,2025,2026,2027,2028,2029,2030,2031].map(y => <option key={y}>{y}</option>)}
                    </SelectInput>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" style={{ fontSize: 16 }}>expand_more</span>
                  </div>
                </div>
              </div>
              <div>
                <FieldLabel>Construction progress (%)</FieldLabel>
                <TextInput placeholder="0–100" value={progressPct} onChange={e => setProgressPct(e.target.value.replace(/\D/g, ''))} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {[['Total units', totalUnits, setTotalUnits, 'e.g. 420'],['Available units', availUnits, setAvailUnits, 'e.g. 87'],['Floors', floors, setFloors, 'e.g. 10'],['Buildings / phases', buildings, setBuildings, 'e.g. 3']].map(([label, val, setter, ph]) => (
                  <div key={label}>
                    <FieldLabel>{label}</FieldLabel>
                    <TextInput placeholder={ph} value={val} onChange={e => setter(e.target.value)} />
                  </div>
                ))}
              </div>
            </Card>
          </section>

          {/* Section 4 — Unit types */}
          <section id="section-4" className="space-y-5 scroll-mt-28">
            <SectionHeader num={4} title="Unit types" sub="Each unit configuration available in the complex." />
            <Card>
              <div className="hidden md:grid grid-cols-9 gap-2 text-[10px] font-bold uppercase tracking-wide text-gray-400 dark:text-gray-600 px-1">
                {['Type label','Rooms','Baths','m² from','m² to','€ from','€ to','Units','Avail.'].map(h => (
                  <span key={h} className={h === 'Type label' ? 'col-span-2' : 'text-center'}>{h}</span>
                ))}
              </div>
              <div className="space-y-2">
                {units.map((u, i) => (
                  <div key={i} className="grid grid-cols-2 md:grid-cols-9 gap-2 items-center bg-gray-50 dark:bg-[#0d0d0d] rounded-lg p-2">
                    <input placeholder="e.g. Studio A" value={u.label} onChange={e => handleUnitChange(i, 'label', e.target.value)}
                      className="col-span-2 h-8 border border-gray-200 dark:border-[#333] bg-white dark:bg-[#1a1a1a] rounded px-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                    {['rooms','baths','sqFrom','sqTo','priceFrom','priceTo','count','avail'].map(field => (
                      <input key={field} placeholder="—" value={u[field]} onChange={e => handleUnitChange(i, field, e.target.value)}
                        className="h-8 border border-gray-200 dark:border-[#333] bg-white dark:bg-[#1a1a1a] rounded px-2 text-xs text-center text-gray-900 dark:text-white focus:outline-none focus:border-primary" />
                    ))}
                    <button type="button" onClick={() => handleRemoveUnit(i)} className="text-gray-300 hover:text-red-500 transition hidden md:flex justify-center">
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={handleAddUnit} className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>Add unit type
              </button>
            </Card>
          </section>

          {/* Section 5 — Pricing */}
          <section id="section-5" className="space-y-5 scroll-mt-28">
            <SectionHeader num={5} title="Pricing & offers" sub="Price range, €/m², VAT and buyer options." />
            <Card>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div><FieldLabel>Price from (€)</FieldLabel><TextInput placeholder="e.g. 89000" value={priceMin} onChange={e => setPriceMin(e.target.value)} /></div>
                <div><FieldLabel>Price to (€)</FieldLabel><TextInput placeholder="e.g. 320000" value={priceMax} onChange={e => setPriceMax(e.target.value)} /></div>
                <div><FieldLabel>Price per m² (€)</FieldLabel><TextInput placeholder="e.g. 2300" value={ppsm} onChange={e => setPpsm(e.target.value)} /></div>
              </div>
              <div>
                <FieldLabel>VAT rate</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['5%', '9%', '19%'].map(v => (
                    <Pill key={v} label={`VAT ${v}`} active={vat === v} onClick={() => setVat(v)} />
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Buyer options & offers</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {[['Developer installments','payments'],['Mortgage accepted','account_balance'],['Noua Casă eligible','home_work'],['Parking included','local_parking'],['Storage included','inventory_2'],['Promotion / discount','sell'],['Move-in ready','login']].map(([label, icon]) => (
                    <Pill key={label} label={label} icon={icon} active={offers.has(label)} onClick={() => setOffers(o => toggleSet(o, label))} />
                  ))}
                </div>
              </div>
            </Card>
          </section>

          {/* Section 6 — Energy & finishes */}
          <section id="section-6" className="space-y-5 scroll-mt-28">
            <SectionHeader num={6} title="Energy & finishes" sub="Energy class, delivery standard and technical specs." />
            <Card>
              <div>
                <FieldLabel>Energy class</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['A+','A','B','C','D'].map(e => (
                    <Pill key={e} label={e} active={energy === e} onClick={() => setEnergy(e)} />
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Finishes / delivery standard</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['Gray structure','Semi-finished','Turnkey','Furnished'].map(f => (
                    <Pill key={f} label={f} active={finishes.has(f)} onClick={() => setFinishes(s => toggleSet(s, f))} />
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Building material</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['BCA','Brick','Reinforced concrete','Wood','Mixed'].map(m => (
                    <Pill key={m} label={m} active={material.has(m)} onClick={() => setMaterial(s => toggleSet(s, m))} />
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Heating</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {['Own boiler','District heating','Electric','Heat pump','Floor heating'].map(h => (
                    <Pill key={h} label={h} active={heating.has(h)} onClick={() => setHeating(s => toggleSet(s, h))} />
                  ))}
                </div>
              </div>
            </Card>
          </section>

          {/* Section 7 — Amenities */}
          <section id="section-7" className="space-y-5 scroll-mt-28">
            <SectionHeader num={7} title="Amenities & highlights" sub="Shared facilities and standout selling points." />
            <Card>
              <div>
                <FieldLabel>Complex amenities</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {[['Pool','pool'],['Gym','fitness_center'],['Playground','toys'],['Parking','local_parking'],['Green spaces','park'],['Security','security'],['EV charging','ev_station'],['Spa','spa'],['Sauna','whatshot'],['Rooftop','deck'],['Co-working','groups'],['Concierge','concierge'],['Bike storage','pedal_bike'],['Retail','storefront'],['Smart building','smart_toy'],['Elevator','elevator'],['School nearby','school'],['Lake view','water'],['Beach access','beach_access'],['Ski in / out','downhill_skiing'],['Food court','restaurant'],['Loading bays','forklift']].map(([label, icon]) => (
                    <Pill key={label} label={label} icon={icon} active={amenities.has(label)} onClick={() => setAmenities(s => toggleSet(s, label))} />
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Project highlights</FieldLabel>
                <div className="space-y-2">
                  {highlights.map((hl, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 16 }}>star</span>
                      <TextInput placeholder="e.g. First BREEAM-certified complex in Iași" value={hl} onChange={e => setHighlights(h => h.map((v, idx) => idx === i ? e.target.value : v))} className="flex-1" />
                      {highlights.length > 1 && (
                        <button type="button" onClick={() => setHighlights(h => h.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">
                          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>close</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={() => setHighlights(h => [...h, ''])} className="mt-2 text-xs font-semibold text-primary flex items-center gap-1 hover:underline">
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>Add highlight
                </button>
              </div>
            </Card>
          </section>

          {/* Section 8 — Media */}
          <section id="section-8" className="space-y-5 scroll-mt-28">
            <SectionHeader num={8} title="Media" sub="Logo, gallery, site plan and brochure." />
            <Card>
              <div>
                <FieldLabel>Developer logo</FieldLabel>
                <label className="cursor-pointer inline-flex">
                  <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-[#333] flex items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition overflow-hidden">
                    <span className="material-symbols-outlined" style={{ fontSize: 28 }}>add_photo_alternate</span>
                  </div>
                  <input type="file" accept="image/*" className="hidden" />
                </label>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <FieldLabel>Gallery photos</FieldLabel>
                  <span className="text-[11px] text-gray-400">{gallery.length} photos</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {gallery.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-[#222]">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => setGallery(g => g.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-red-500 transition">
                        <span className="material-symbols-outlined" style={{ fontSize: 14 }}>close</span>
                      </button>
                    </div>
                  ))}
                  <label className="cursor-pointer aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-[#333] flex items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition">
                    <span className="material-symbols-outlined" style={{ fontSize: 28 }}>add_photo_alternate</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryPick} />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FieldLabel>Site plan / floor plans</FieldLabel>
                  <label className="cursor-pointer flex items-center gap-2 text-sm rounded-xl border-2 border-dashed border-gray-300 dark:border-[#333] px-4 py-3 text-gray-500 hover:border-primary hover:text-primary transition">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>upload_file</span>
                    Upload site plan…
                    <input type="file" accept="image/*,application/pdf" className="hidden" />
                  </label>
                </div>
                <div>
                  <FieldLabel>Brochure (PDF)</FieldLabel>
                  <label className="cursor-pointer flex items-center gap-2 text-sm rounded-xl border-2 border-dashed border-gray-300 dark:border-[#333] px-4 py-3 text-gray-500 hover:border-primary hover:text-primary transition">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>picture_as_pdf</span>
                    Upload brochure…
                    <input type="file" accept="application/pdf" className="hidden" />
                  </label>
                </div>
              </div>
            </Card>
          </section>

          {/* Section 9 — Description */}
          <section id="section-9" className="space-y-5 scroll-mt-28">
            <SectionHeader num={9} title="Description" sub="The story buyers will read." />
            <Card>
              <div className="flex items-center justify-between">
                <FieldLabel>About the project</FieldLabel>
                <button type="button" className="text-xs font-bold text-primary flex items-center gap-1 border border-primary/40 rounded-lg px-2.5 py-1 hover:bg-primary/5 transition">
                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>auto_awesome</span>
                  Generate with AI
                </button>
              </div>
              <textarea rows={7} placeholder="Describe the development, its concept, location advantages and lifestyle…"
                value={description} onChange={e => setDescription(e.target.value)}
                className="w-full border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 resize-y"
              />
              <p className="text-[11px] text-gray-400 dark:text-gray-600">Minimum ~40 characters. AI uses the details you already entered.</p>
            </Card>
          </section>

          {/* Section 10 — Contact & publish */}
          <section id="section-10" className="space-y-5 scroll-mt-28">
            <SectionHeader num={10} title="Contact & publish" sub="Sales contact, then review and publish." />
            <Card>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div><FieldLabel>Sales contact name</FieldLabel><TextInput placeholder="e.g. Sales Office" value={contactName} onChange={e => setContactName(e.target.value)} /></div>
                <div><FieldLabel>Phone</FieldLabel><TextInput type="tel" placeholder="+40 …" value={contactPhone} onChange={e => setContactPhone(e.target.value)} /></div>
                <div><FieldLabel>Email</FieldLabel><TextInput type="email" placeholder="sales@…" value={contactEmail} onChange={e => setContactEmail(e.target.value)} /></div>
                <div><FieldLabel>Website</FieldLabel><TextInput type="url" placeholder="https://…" value={website} onChange={e => setWebsite(e.target.value)} /></div>
              </div>
              <div>
                <FieldLabel>Sales office address</FieldLabel>
                <TextInput placeholder="Showroom / sales office location" value={salesOffice} onChange={e => setSalesOffice(e.target.value)} />
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100 dark:border-[#1a1a1a]">
                <button type="button" className="px-5 py-2.5 rounded-lg text-sm font-bold border border-gray-300 dark:border-[#333] text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary transition flex items-center gap-1.5">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>save</span>Save draft
                </button>
                <button type="button" className="px-5 py-2.5 rounded-lg text-sm font-bold border-2 border-primary text-primary hover:bg-primary/5 transition flex items-center gap-1.5">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>visibility</span>Preview
                </button>
                <button type="button" onClick={() => setSubmitted(true)}
                  className="px-6 py-2.5 rounded-lg text-sm font-bold bg-primary hover:bg-primary-dark text-white transition flex items-center gap-1.5">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>publish</span>Publish complex
                </button>
              </div>
            </Card>
          </section>
        </main>
      </div>
    </Layout>
  );
}
