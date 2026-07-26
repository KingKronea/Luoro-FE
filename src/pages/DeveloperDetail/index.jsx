import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ReviewsSection from '@/components/common/ReviewsSection';
import { useDeveloper } from '@/hooks/useDeveloper';
import { useComplexes } from '@/hooks/useComplexes';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';

const MOCK_REVIEWS = [
  { rating: 5, author: 'Bogdan T.', date: '2025-02-14', text: 'Bought a 2-bedroom in their new complex and the quality exceeded expectations. Construction finished on time and the finish was premium.' },
  { rating: 4, author: 'Elena S.', date: '2025-01-20', text: 'Professional team, transparent process. The unit we got is beautiful. Minor delays in paperwork but overall a great experience.' },
  { rating: 5, author: 'Radu M.', date: '2024-12-05', text: 'Third property I buy from them. Consistent quality, fair pricing, and they stand behind their work.' },
];

const TABS = ['Projects', 'Units', 'Reviews'];

const UNIT_TYPES = [
  { label: 'Studio', rooms: 0, icon: 'meeting_room' },
  { label: '1 Bedroom', rooms: 1, icon: 'bed' },
  { label: '2 Bedrooms', rooms: 2, icon: 'bed' },
  { label: '3+ Bedrooms', rooms: 3, icon: 'king_bed' },
];

export default function DeveloperDetail() {
  const { id } = useParams();
  const { format } = useCurrency();
  const [activeTab, setActiveTab] = useState('Projects');

  const { data: developer, loading: devLoading } = useDeveloper(id);
  const { data: complexesData } = useComplexes(id ? { developerId: id } : null);
  const complexes = complexesData?.data ?? [];
  const { data: unitsData } = useProperties(id ? { developerId: id } : null);
  const allUnits = unitsData?.data ?? [];

  if (devLoading) return <Layout><div className="max-w-7xl mx-auto px-4 py-20 text-center"><p className="text-gray-500 dark:text-gray-400">Loading…</p></div></Layout>;

  if (!developer) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 dark:text-gray-400">Developer not found.</p>
        <Link to="/developers" className="text-primary hover:underline mt-2 block">← Developers</Link>
      </div>
    </Layout>
  );

  const statuses = ['Under Construction', 'Completed', 'Planned'];
  const completedCount = complexes.filter(c => c.status === 'Completed' || c.status === 'Ready').length;
  const underConstructionCount = complexes.filter(c => c.status === 'Under Construction' || c.status === 'In Progress').length;
  const progressPct = complexes.length > 0 ? Math.round((completedCount / complexes.length) * 100) : 0;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <Link to="/developers" className="hover:text-primary">Developers</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">{developer.name}</span>
        </nav>

        {/* Header */}
        <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-6 mb-6">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-xl border border-gray-100 dark:border-[#333] bg-gray-50 dark:bg-black flex items-center justify-center shrink-0 overflow-hidden">
              {developer.logo ? <img src={developer.logo} alt={developer.name} className="w-full h-full object-contain p-2" /> : <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 40 }}>corporate_fare</span>}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{developer.name}</h1>
                {developer.verified && (
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                    <span className="material-symbols-outlined" style={{ fontSize: 12 }}>verified</span> Verified
                  </span>
                )}
              </div>
              {developer.city && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>{developer.city}
                </p>
              )}
              {developer.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">{developer.description}</p>
              )}
              <div className="flex flex-wrap gap-5 mt-3 text-sm">
                {complexes.length > 0 && <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{complexes.length}</strong> projects</span>}
                {developer.founded && <span className="text-gray-600 dark:text-gray-400">Est. <strong className="text-gray-900 dark:text-white">{developer.founded}</strong></span>}
              </div>
            </div>
            {developer.phone && (
              <a href={`tel:${developer.phone}`} className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-sm transition shrink-0">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>phone</span> Contact
              </a>
            )}
          </div>

          {/* Progress bars */}
          {complexes.length > 0 && (
            <div className="mt-5 pt-5 border-t border-gray-100 dark:border-[#1a1a1a] grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Projects completed</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{completedCount}/{complexes.length}</span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Under construction</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{underConstructionCount}</span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${complexes.length > 0 ? (underConstructionCount / complexes.length) * 100 : 0}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Available units</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{allUnits.length}</span>
                </div>
                <div className="h-1.5 bg-gray-100 dark:bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: allUnits.length > 0 ? '100%' : '0%' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-[#222] mb-6 flex gap-6">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-semibold border-b-2 transition ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab}
              {tab === 'Projects' && complexes.length > 0 && (
                <span className="ml-1.5 text-xs bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">{complexes.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Projects tab */}
        {activeTab === 'Projects' && (
          complexes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {complexes.map(c => {
                const isCompleted = c.status === 'Completed' || c.status === 'Ready';
                const isUnderConstruction = c.status === 'Under Construction' || c.status === 'In Progress';
                return (
                  <Link key={c.id} to={`/complex/${c.id}`} className="group bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] overflow-hidden hover:border-primary/50 transition-all">
                    {c.photo && (
                      <div className="h-44 overflow-hidden">
                        <img src={c.photo} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-primary transition">{c.name}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isCompleted ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' :
                          isUnderConstruction ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600' :
                          'bg-primary/10 text-primary'
                        }`}>{c.status}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-0.5">
                        <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>{c.city}
                      </p>
                      <div className="flex gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        {c.totalUnits && <span><strong className="text-gray-900 dark:text-white">{c.totalUnits}</strong> units</span>}
                        {c.priceFrom && <span>From <strong className="text-primary">{format(c.priceFrom)}</strong></span>}
                      </div>
                      {isUnderConstruction && c.progress != null && (
                        <div className="mt-3">
                          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                            <span>Construction progress</span>
                            <span>{c.progress}%</span>
                          </div>
                          <div className="h-1 bg-gray-100 dark:bg-[#1a1a1a] rounded-full overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${c.progress}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-16">No projects listed.</p>
          )
        )}

        {/* Units tab */}
        {activeTab === 'Units' && (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {UNIT_TYPES.map(({ label, rooms, icon }) => {
                const count = allUnits.filter(u => rooms === 3 ? (u.rooms || 0) >= 3 : (u.rooms || 0) === rooms).length;
                const minPrice = Math.min(...allUnits.filter(u => rooms === 3 ? (u.rooms || 0) >= 3 : (u.rooms || 0) === rooms).map(u => u.priceNum || Infinity).filter(Boolean));
                return (
                  <div key={label} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 text-center">
                    <span className="material-symbols-outlined text-primary block mb-2" style={{ fontSize: 24 }}>{icon}</span>
                    <div className="font-bold text-gray-900 dark:text-white text-sm">{label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{count} units</div>
                    {isFinite(minPrice) && <div className="text-xs text-primary font-semibold mt-1">From {format(minPrice)}</div>}
                  </div>
                );
              })}
            </div>
            {allUnits.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-center py-16">No available units listed.</p>
            )}
            {allUnits.length > 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400">Browse all <Link to={`/search?developer=${id}`} className="text-primary hover:underline">{allUnits.length} available units →</Link></p>
            )}
          </div>
        )}

        {/* Reviews tab */}
        {activeTab === 'Reviews' && (
          <ReviewsSection reviews={MOCK_REVIEWS} />
        )}
      </div>
    </Layout>
  );
}
