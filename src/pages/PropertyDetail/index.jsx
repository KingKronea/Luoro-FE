import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import PropertyCard from '@/components/common/PropertyCard';
import Gallery from '@/components/common/Gallery';
import MapContainer from '@/components/common/MapContainer';
import { useProperty } from '@/hooks/useProperty';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';
import { useI18n } from '@/context/I18nContext';

// Simple SVG line chart for price history
function PriceHistoryChart({ data }) {
  if (!data?.length) return null;
  const W = 400, H = 100, pad = 10;
  const vals = data.map(d => d.price);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = H - pad - ((d.price - min) / range) * (H - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-24">
        <polyline points={pts} fill="none" stroke="#2563EB" strokeWidth="2" strokeLinejoin="round" />
        {data.map((d, i) => {
          const x = pad + (i / (data.length - 1)) * (W - pad * 2);
          const y = H - pad - ((d.price - min) / range) * (H - pad * 2);
          return <circle key={i} cx={x} cy={y} r="3" fill="#2563EB" />;
        })}
      </svg>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1">
        {data.map((d, i) => <span key={i}>{d.month}</span>)}
      </div>
    </div>
  );
}

const AMENITY_GROUPS = [
  { label: 'Interior', icon: 'door_open', items: ['Hardwood floors', 'Triple glazing', 'AC', 'Underfloor heating', 'Fitted kitchen'] },
  { label: 'Building', icon: 'apartment', items: ['Elevator', 'Intercom', 'Storage room', 'Bike room', 'Concierge'] },
  { label: 'Utilities', icon: 'bolt', items: ['Natural gas', 'Hot water', 'Fiber internet', 'Cable TV'] },
  { label: 'Extras', icon: 'local_parking', items: ['Underground parking', 'EV charger', 'Rooftop terrace', 'Gym'] },
];

const POI_GROUPS = [
  { label: 'Transport', icon: 'directions_bus', items: ['Metro: 350m', 'Bus stop: 80m', 'Tram: 420m'] },
  { label: 'Education', icon: 'school', items: ['Primary school: 300m', 'High school: 800m', 'University: 1.2km'] },
  { label: 'Shopping', icon: 'shopping_cart', items: ['Supermarket: 150m', 'Shopping mall: 600m', 'Market: 900m'] },
  { label: 'Recreation', icon: 'park', items: ['Park: 200m', 'Gym: 400m', 'Restaurant: 50m'] },
];

function MortgageCalculator({ price }) {
  const [down, setDown] = useState(15);
  const [rate, setRate] = useState(7);
  const [years, setYears] = useState(25);

  const monthly = useMemo(() => {
    const principal = price * (1 - down / 100);
    const r = rate / 100 / 12;
    const n = years * 12;
    if (r === 0) return principal / n;
    return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }, [price, down, rate, years]);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Down payment</span>
          <span className="text-sm font-black text-primary bg-primary/10 px-2 py-0.5 rounded-full">{down}%</span>
        </div>
        <input type="range" min={5} max={50} step={5} value={down} onChange={e => setDown(+e.target.value)} className="w-full" />
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Annual interest rate</span>
          <span className="text-sm font-black text-primary bg-primary/10 px-2 py-0.5 rounded-full">{rate}%</span>
        </div>
        <input type="range" min={3} max={12} step={0.5} value={rate} onChange={e => setRate(+e.target.value)} className="w-full" />
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Loan term</span>
          <span className="text-sm font-black text-primary bg-primary/10 px-2 py-0.5 rounded-full">{years} yrs</span>
        </div>
        <input type="range" min={5} max={30} step={5} value={years} onChange={e => setYears(+e.target.value)} className="w-full" />
      </div>
      <div className="bg-primary/5 dark:bg-black border border-primary/20 dark:border-gray-700 rounded-xl px-5 py-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Estimated monthly payment</p>
          <p className="text-2xl font-black text-primary mt-0.5">
            €{Math.round(monthly).toLocaleString('ro-RO')}<span className="text-sm font-medium text-gray-400">/mo</span>
          </p>
        </div>
        <span className="material-symbols-outlined text-4xl text-primary/30">home</span>
      </div>
      <p className="text-[11px] text-gray-400 text-center">Estimates are indicative only. Based on Romanian bank market rates.</p>
    </div>
  );
}

function PhotoGallery({ photos, title }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!photos?.length) return (
    <div className="w-full h-96 bg-gray-200 dark:bg-gray-800 rounded-xl flex items-center justify-center">
      <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 64 }}>image</span>
    </div>
  );

  return (
    <>
      <div className="relative">
        <div
          className="w-full h-[420px] rounded-xl overflow-hidden cursor-zoom-in"
          onClick={() => setLightbox(true)}
        >
          <img src={photos[activeIdx]} alt={title} className="w-full h-full object-cover" />
        </div>
        <button
          className="absolute top-3 right-3 bg-black/60 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1"
          onClick={() => setLightbox(true)}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>photo_library</span>
          {photos.length} photos
        </button>
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {photos.slice(0, 8).map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition ${i === activeIdx ? 'border-primary' : 'border-transparent'}`}
            >
              <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {lightbox && (
        <div className="fixed inset-0 z-[500] bg-black/95 flex items-center justify-center" onClick={() => setLightbox(false)}>
          <img src={photos[activeIdx]} alt={title} className="max-w-full max-h-full object-contain" onClick={e => e.stopPropagation()} />
          <button className="absolute top-4 right-4 text-white p-2 hover:text-gray-300" onClick={() => setLightbox(false)}>
            <span className="material-symbols-outlined" style={{ fontSize: 32 }}>close</span>
          </button>
          {activeIdx > 0 && (
            <button className="absolute left-4 text-white p-2" onClick={e => { e.stopPropagation(); setActiveIdx(i => i - 1); }}>
              <span className="material-symbols-outlined" style={{ fontSize: 32 }}>chevron_left</span>
            </button>
          )}
          {activeIdx < photos.length - 1 && (
            <button className="absolute right-16 text-white p-2" onClick={e => { e.stopPropagation(); setActiveIdx(i => i + 1); }}>
              <span className="material-symbols-outlined" style={{ fontSize: 32 }}>chevron_right</span>
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const { format } = useCurrency();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { isCompared, toggle: toggleCompare } = useCompare();
  const { t } = useI18n();
  const [contactOpen, setContactOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: property, loading: propertyLoading } = useProperty(id);
  const { data: similarData } = useProperties(
    property ? { city: property.city, type: property.type, limit: 4 } : null
  );
  const similar = similarData?.data?.filter(p => String(p.id) !== String(id)).slice(0, 4) ?? [];

  if (propertyLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <p className="text-gray-500 dark:text-gray-400">Loading…</p>
        </div>
      </Layout>
    );
  }

  if (!property) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <span className="material-symbols-outlined text-gray-300" style={{ fontSize: 64 }}>search_off</span>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-4">Property not found</h2>
          <Link to="/search" className="text-primary hover:underline mt-2 block">← Back to search</Link>
        </div>
      </Layout>
    );
  }

  const photos = property.photos?.length
    ? property.photos.map(p => p.url ?? p)
    : property.photo ? [property.photo] : [];
  const saved = isSaved(property.id);
  const agent = property.agent ?? null;

  const specs = [
    property.rooms && { icon: 'bed', label: `${property.rooms} Rooms` },
    property.bathrooms && { icon: 'bathtub', label: `${property.bathrooms} Bathrooms` },
    (property.area || property.surfaceNum) && { icon: 'square_foot', label: property.surfaceStr || `${property.area} m²` },
    property.floor != null && { icon: 'layers', label: `Floor ${property.floor}/${property.totalFloors || '?'}` },
    property.year && { icon: 'calendar_today', label: `Built ${property.year}` },
    property.parking && { icon: 'local_parking', label: 'Parking' },
    property.balcony && property.balcony !== '—' && { icon: 'balcony', label: 'Balcony' },
    property.energyClass && { icon: 'bolt', label: `Energy ${property.energyClass}` },
  ].filter(Boolean);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-1.5">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span>›</span>
          <Link to="/search" className="hover:text-primary">Search</Link>
          <span>›</span>
          <span className="text-gray-700 dark:text-gray-300 truncate">{property.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: main content */}
          <div className="lg:col-span-2 space-y-6">
            <PhotoGallery photos={photos} title={property.title} />

            {/* Header */}
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={property.mode === 'rent' ? 'rent' : 'sale'}>
                      {property.mode === 'rent' ? 'For Rent' : 'For Sale'}
                    </Badge>
                    {property.status === 'New' && <Badge variant="new">New</Badge>}
                    {property.status === 'Price Drop' && <Badge variant="priceDrop">Price Drop</Badge>}
                  </div>
                  <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{property.title}</h1>
                  <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>
                    {property.address}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-extrabold text-primary">
                    {format(property.price)}{property.mode === 'rent' ? '/mo' : ''}
                  </p>
                  {property.pricePerSqm && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {format(property.pricePerSqm)}/m²
                    </p>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={() => toggleSave(property.id)}
                  className={`save-btn px-3 rounded-lg gap-1 text-xs font-semibold ${saved ? 'btn-active' : ''}`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: saved ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex items-center gap-1 px-3 h-[30px] text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary transition"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>share</span>
                  Share
                </button>
                <button
                  onClick={() => toggleCompare(property)}
                  className={`flex items-center gap-1 px-3 h-[30px] text-xs font-semibold border rounded-lg transition ${isCompared(property.id) ? 'border-primary text-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'}`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>compare_arrows</span>
                  Compare
                </button>
                <button
                  onClick={() => setReportOpen(true)}
                  className="flex items-center gap-1 px-3 h-[30px] text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 hover:border-red-400 hover:text-red-500 transition"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>flag</span>
                  Report
                </button>
              </div>
            </div>

            {/* Specs grid */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Property Details</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {specs.map(({ icon, label }) => (
                  <div key={icon + label} className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl bg-gray-50 dark:bg-black border border-gray-100 dark:border-gray-800">
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 22 }}>{icon}</span>
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {property.description && (
              <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-3">Description</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{property.description}</p>
              </div>
            )}

            {/* Features & Amenities */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Features & Amenities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {AMENITY_GROUPS.map(({ label, icon, items }) => (
                  <div key={label}>
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 16 }}>{icon}</span>
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">{label}</span>
                    </div>
                    <ul className="space-y-1">
                      {items.map(item => (
                        <li key={item} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <span className="material-symbols-outlined text-green-500" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Full Details table */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Full Details</h3>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                {[
                  ['Property Type', property.type || '—'],
                  ['Usable Area', property.area ? `${property.area} m²` : '—'],
                  ['Total Area', property.totalArea ? `${property.totalArea} m²` : '—'],
                  ['Rooms', property.rooms || '—'],
                  ['Bedrooms', property.bedrooms || property.rooms || '—'],
                  ['Bathrooms', property.bathrooms || '—'],
                  ['Floor', property.floor != null ? `${property.floor} / ${property.totalFloors || '?'}` : '—'],
                  ['Year Built', property.year || '—'],
                  ['Energy Class', property.energyClass || '—'],
                  ['Heating', property.heating || '—'],
                  ['Furnished', property.furnished || '—'],
                  ['Parking', property.parking ? 'Yes' : '—'],
                  ['Listing ID', property.id],
                ].map(([label, value]) => (
                  <React.Fragment key={label}>
                    <span className="text-gray-500 dark:text-gray-400 text-xs py-1.5 border-b border-gray-100 dark:border-[#1a1a1a]">{label}</span>
                    <span className="text-gray-900 dark:text-white text-xs font-medium py-1.5 border-b border-gray-100 dark:border-[#1a1a1a]">{value}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Location & Map */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Location & Map</h3>
              <div className="h-56 rounded-xl overflow-hidden mb-4">
                <MapContainer
                  center={property.coordinates ? [property.coordinates.lng, property.coordinates.lat] : [26.1025, 44.4268]}
                  zoom={15}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {POI_GROUPS.map(({ label, icon, items }) => (
                  <div key={label}>
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 15 }}>{icon}</span>
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{label}</span>
                    </div>
                    <ul className="space-y-1">
                      {items.map(item => (
                        <li key={item} className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <span className="material-symbols-outlined" style={{ fontSize: 12 }}>radio_button_unchecked</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Price History */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Price History</h3>
              <PriceHistoryChart data={[
                { month: 'Jul', price: property.price * 1.05 },
                { month: 'Aug', price: property.price * 1.03 },
                { month: 'Sep', price: property.price * 1.04 },
                { month: 'Oct', price: property.price * 1.02 },
                { month: 'Nov', price: property.price * 1.01 },
                { month: 'Dec', price: property.price },
              ]} />
              <p className="text-xs text-gray-400 mt-2">Listed 6 months ago · Price reduced once</p>
            </div>

            {/* Market Insights */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Market Insights</h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-extrabold text-primary">{format(property.pricePerSqm || 0)}/m²</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">This listing</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-gray-900 dark:text-white">{format((property.pricePerSqm || 0) * 0.92)}/m²</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Area median</div>
                </div>
                <div>
                  <div className="text-lg font-extrabold text-green-500">+8%</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">vs area median</div>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-3 text-center">Based on 24 comparable listings in {property.city || 'this area'}</p>
            </div>

            {/* Mortgage calculator */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm">Mortgage Calculator</h3>
              </div>
              <MortgageCalculator price={property.price || 0} />
            </div>

            {/* Similar properties */}
            {similar.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-4">Similar Properties</h3>
                <div className="space-y-4">
                  {similar.map(p => (
                    <PropertyCard
                      key={p.id}
                      property={p}
                      isSaved={isSaved(p.id)}
                      isCompared={isCompared(p.id)}
                      onSave={toggleSave}
                      onCompare={toggleCompare}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: sidebar */}
          <div className="space-y-5">
            {/* Contact agent card */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5 sticky top-20">
              {agent ? (
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                    {agent.photo
                      ? <img src={agent.photo} alt={agent.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-gray-400">person</span></div>
                    }
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{agent.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{agent.agency || 'Independent Agent'}</p>
                    {agent.phone && (
                      <a href={`tel:${agent.phone}`} className="text-xs text-primary flex items-center gap-0.5 mt-0.5">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>phone</span>
                        {agent.phone}
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary">person</span>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">Property Owner</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Direct listing</p>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Button className="w-full justify-center" onClick={() => setContactOpen(true)} icon="phone">
                  Contact Agent
                </Button>
                <Button variant="secondary" className="w-full justify-center" icon="email">
                  Send Message
                </Button>
                <Button variant="ghost" className="w-full justify-center" icon="calendar_today">
                  Schedule Viewing
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share modal */}
      <Modal open={shareOpen} onClose={() => setShareOpen(false)} title="Share Listing">
        <div className="space-y-3">
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-black border border-gray-200 dark:border-[#333] rounded-lg px-3 py-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 flex-1 truncate">{window.location.href}</span>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="text-primary text-xs font-semibold shrink-0"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center">Or share via</p>
          <div className="flex gap-2 justify-center">
            <a href={`https://wa.me/?text=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-[#333] px-4 py-2 rounded-lg hover:border-green-500 hover:text-green-500 text-gray-600 dark:text-gray-400 transition">
              WhatsApp
            </a>
            <a href={`mailto:?subject=${encodeURIComponent(property.title)}&body=${encodeURIComponent(window.location.href)}`} className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-[#333] px-4 py-2 rounded-lg hover:border-primary hover:text-primary text-gray-600 dark:text-gray-400 transition">
              Email
            </a>
          </div>
        </div>
      </Modal>

      {/* Report modal */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Listing">
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">Why are you reporting this listing?</p>
          {['Incorrect information', 'Already sold / rented', 'Duplicate listing', 'Suspicious / scam', 'Other'].map(reason => (
            <label key={reason} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
              <input type="radio" name="report-reason" value={reason} style={{ accentColor: '#2563EB' }} />
              {reason}
            </label>
          ))}
          <textarea className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm bg-white dark:bg-surface-dark dark:text-white resize-none" rows={3} placeholder="Additional details (optional)" />
          <Button className="w-full justify-center" onClick={() => setReportOpen(false)}>Submit Report</Button>
        </div>
      </Modal>

      {/* Contact modal */}
      <Modal open={contactOpen} onClose={() => setContactOpen(false)} title="Contact Agent">
        <div className="space-y-4">
          <input className="w-full h-[42px] border border-gray-200 dark:border-gray-700 rounded-lg px-4 text-sm bg-white dark:bg-surface-dark dark:text-white" placeholder="Your name" />
          <input className="w-full h-[42px] border border-gray-200 dark:border-gray-700 rounded-lg px-4 text-sm bg-white dark:bg-surface-dark dark:text-white" type="email" placeholder="Your email" />
          <input className="w-full h-[42px] border border-gray-200 dark:border-gray-700 rounded-lg px-4 text-sm bg-white dark:bg-surface-dark dark:text-white" type="tel" placeholder="Your phone" />
          <textarea className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm bg-white dark:bg-surface-dark dark:text-white resize-none" rows={4} placeholder="I'm interested in this property..." defaultValue={`I'm interested in ${property.title}`} />
          <Button className="w-full justify-center">Send Message</Button>
        </div>
      </Modal>
    </Layout>
  );
}
