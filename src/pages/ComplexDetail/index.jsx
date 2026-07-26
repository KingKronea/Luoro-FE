import React, { useState, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Gallery from '@/components/common/Gallery';
import PropertyCard from '@/components/common/PropertyCard';
import ReviewsSection from '@/components/common/ReviewsSection';
import { useComplex } from '@/hooks/useComplex';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';

const UNIT_TYPE_TABS = [
  { label: 'All', rooms: null },
  { label: 'Studio', rooms: 0 },
  { label: '1 Bed', rooms: 1 },
  { label: '2 Bed', rooms: 2 },
  { label: '3+ Bed', rooms: 3 },
];

const POI_GROUPS = [
  { icon: 'local_grocery_store', label: 'Grocery', items: ['Lidl — 300m', 'Carrefour — 600m', 'Mega Image — 800m'] },
  { icon: 'school', label: 'Schools', items: ['School No. 12 — 450m', 'International School — 1.2km'] },
  { icon: 'directions_transit', label: 'Transit', items: ['Bus stop — 150m', 'Metro station — 700m'] },
  { icon: 'local_hospital', label: 'Healthcare', items: ['MedLife Clinic — 900m', 'County Hospital — 2.1km'] },
];

const MOCK_REVIEWS = [
  { rating: 5, author: 'Marius P.', date: '2025-03-08', text: 'Excellent build quality and great location. The amenities are top notch — love the underground parking and the gym.' },
  { rating: 4, author: 'Ana G.', date: '2025-01-14', text: 'Very happy with our apartment. The finishings are premium and the developer was transparent throughout the process.' },
  { rating: 5, author: 'Cristi T.', date: '2024-12-02', text: 'Third purchase from this developer. Consistent quality and the community feel in the complex is wonderful.' },
];

const NAV_SECTIONS = ['Gallery', 'Units', 'Amenities', 'Location', 'Developer'];

export default function ComplexDetail() {
  const { id } = useParams();
  const { format } = useCurrency();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { isCompared, toggle: toggleCompare } = useCompare();
  const [unitTab, setUnitTab] = useState('All');
  const [activeSection, setActiveSection] = useState('Gallery');
  const sectionRefs = useRef({});

  const { data: complex, loading: complexLoading } = useComplex(id);
  const { data: unitsData } = useProperties(id ? { complexId: id } : null);
  const allUnits = unitsData?.data ?? [];

  const filteredUnits = useMemo(() => {
    const tab = UNIT_TYPE_TABS.find(t => t.label === unitTab);
    if (!tab || tab.rooms === null) return allUnits;
    if (tab.rooms === 3) return allUnits.filter(u => (u.rooms || 0) >= 3);
    return allUnits.filter(u => (u.rooms || 0) === tab.rooms);
  }, [allUnits, unitTab]);

  const scrollToSection = (section) => {
    setActiveSection(section);
    const el = sectionRefs.current[section];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (complexLoading) return <Layout><div className="max-w-7xl mx-auto px-4 py-20 text-center"><p className="text-gray-500 dark:text-gray-400">Loading…</p></div></Layout>;

  if (!complex) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 dark:text-gray-400">Complex not found.</p>
        <Link to="/" className="text-primary hover:underline mt-2 block">← Home</Link>
      </div>
    </Layout>
  );

  const photos = complex.photos?.length ? complex.photos : complex.photo ? [complex.photo] : [];
  const amenities = complex.amenities || [];
  const developer = complex.developer ?? null;
  const isUnderConstruction = complex.status === 'Under Construction' || complex.status === 'In Progress';

  return (
    <Layout>
      {/* Sticky section nav */}
      <div className="sticky top-16 z-30 bg-white dark:bg-black border-b border-gray-200 dark:border-[#222]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-6 overflow-x-auto scrollbar-none">
            {NAV_SECTIONS.map(sec => (
              <button
                key={sec}
                onClick={() => scrollToSection(sec)}
                className={`py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  activeSection === sec
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
            {developer && <><Link to={`/developer/${developer.id}`} className="hover:text-primary">{developer.name}</Link><span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span></>}
            <span className="text-gray-900 dark:text-white">{complex.name}</span>
          </nav>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{complex.name}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>
                {complex.address || complex.city}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {complex.status && (
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  isUnderConstruction ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600' : 'bg-primary/10 text-primary'
                }`}>{complex.status}</span>
              )}
              {complex.totalUnits && <span className="text-xs font-semibold px-3 py-1 bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 rounded-full">{complex.totalUnits} units</span>}
              {complex.priceFrom && <span className="text-xs font-bold px-3 py-1 bg-primary text-white rounded-full">From {format(complex.priceFrom)}</span>}
            </div>
          </div>
        </div>

        {/* Gallery section */}
        <div ref={el => sectionRefs.current['Gallery'] = el} className="mb-8 scroll-mt-28">
          {photos.length > 0 ? (
            <Gallery photos={photos} className="h-80 w-full" />
          ) : (
            <div className="h-72 bg-gray-100 dark:bg-[#1a1a1a] rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 48 }}>apartment</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            {complex.description && (
              <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
                <h2 className="font-bold text-gray-900 dark:text-white mb-3">About this complex</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{complex.description}</p>
              </div>
            )}

            {/* Construction progress */}
            {isUnderConstruction && complex.progress != null && (
              <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">Construction Progress</h2>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Overall completion</span>
                  <span className="font-bold text-gray-900 dark:text-white">{complex.progress}%</span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${complex.progress}%` }} />
                </div>
                {complex.deliveryDate && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-1">
                    <span className="material-symbols-outlined" style={{ fontSize: 13 }}>calendar_today</span>
                    Expected delivery: <strong className="text-gray-700 dark:text-gray-300 ml-1">{complex.deliveryDate}</strong>
                  </p>
                )}
              </div>
            )}

            {/* Units section */}
            <div ref={el => sectionRefs.current['Units'] = el} className="scroll-mt-28">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900 dark:text-white text-lg">Available Units</h2>
              </div>
              {/* Unit type tabs */}
              <div className="flex flex-wrap gap-2 mb-5">
                {UNIT_TYPE_TABS.map(tab => (
                  <button
                    key={tab.label}
                    onClick={() => setUnitTab(tab.label)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                      unitTab === tab.label
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-gray-300 dark:border-[#374151] text-gray-500 dark:text-[#9ca3af] hover:border-primary hover:text-primary'
                    }`}
                  >
                    {tab.label}
                    {tab.rooms !== null && (
                      <span className="ml-1 opacity-60">
                        ({tab.rooms === 3
                          ? allUnits.filter(u => (u.rooms || 0) >= 3).length
                          : allUnits.filter(u => (u.rooms || 0) === tab.rooms).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {filteredUnits.length > 0 ? (
                <div className="space-y-4">
                  {filteredUnits.slice(0, 6).map(p => <PropertyCard key={p.id} property={p} isSaved={isSaved(p.id)} isCompared={isCompared(p.id)} onSave={toggleSave} onCompare={toggleCompare} />)}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400 text-center py-10">No units matching this type.</p>
              )}
            </div>

            {/* Amenities section */}
            <div ref={el => sectionRefs.current['Amenities'] = el} className="scroll-mt-28">
              {amenities.length > 0 && (
                <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
                  <h2 className="font-bold text-gray-900 dark:text-white mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {amenities.map(a => (
                      <span key={a} className="text-xs font-medium px-3 py-1.5 bg-gray-100 dark:bg-black border border-gray-200 dark:border-[#1a1a1a] rounded-full text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>check_circle</span>{a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Location / POI section */}
            <div ref={el => sectionRefs.current['Location'] = el} className="scroll-mt-28">
              <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4">Location & Nearby</h2>
                <div className="h-48 bg-gray-100 dark:bg-[#1a1a1a] rounded-lg mb-5 flex items-center justify-center">
                  <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 36 }}>map</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {POI_GROUPS.map(({ icon, label, items }) => (
                    <div key={label}>
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="material-symbols-outlined text-primary" style={{ fontSize: 16 }}>{icon}</span>
                        <span className="text-xs font-bold text-gray-900 dark:text-white">{label}</span>
                      </div>
                      <ul className="space-y-1">
                        {items.map(item => (
                          <li key={item} className="text-xs text-gray-500 dark:text-gray-400">{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Developer section */}
            <div ref={el => sectionRefs.current['Developer'] = el} className="scroll-mt-28">
              {developer && (
                <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
                  <h2 className="font-bold text-gray-900 dark:text-white mb-4">Developer</h2>
                  <Link to={`/developer/${developer.id}`} className="group flex items-center gap-4 hover:opacity-80 transition">
                    <div className="w-12 h-12 rounded-xl border border-gray-100 dark:border-[#333] bg-gray-50 dark:bg-black flex items-center justify-center shrink-0 overflow-hidden">
                      {developer.logo ? <img src={developer.logo} alt={developer.name} className="w-full h-full object-contain p-1" /> : <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 26 }}>corporate_fare</span>}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white group-hover:text-primary transition">{developer.name}</p>
                      {developer.city && <p className="text-xs text-gray-500 dark:text-gray-400">{developer.city}</p>}
                      {developer.complexCount && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{developer.complexCount} projects</p>}
                    </div>
                  </Link>
                  {developer.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">{developer.description}</p>
                  )}
                </div>
              )}
            </div>

            {/* Reviews */}
            <ReviewsSection reviews={MOCK_REVIEWS} />
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5 sticky top-28">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4">Enquire about {complex.name}</h3>
              <div className="space-y-3">
                <input className="w-full h-10 px-3 border border-gray-200 dark:border-[#3a3a3a] rounded-lg text-sm bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]" placeholder="Your name" />
                <input type="email" className="w-full h-10 px-3 border border-gray-200 dark:border-[#3a3a3a] rounded-lg text-sm bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]" placeholder="Your email" />
                <textarea className="w-full px-3 py-2 border border-gray-200 dark:border-[#3a3a3a] rounded-lg text-sm bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white resize-none focus:outline-none" rows={4} placeholder={`I'm interested in ${complex.name}…`} />
                <button className="w-full bg-primary hover:bg-primary-dark text-white rounded-lg py-2.5 font-bold text-sm transition">Send Enquiry</button>
              </div>
              {complex.priceFrom && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-[#1a1a1a] text-center">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Starting from</div>
                  <div className="text-2xl font-extrabold text-primary">{format(complex.priceFrom)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
