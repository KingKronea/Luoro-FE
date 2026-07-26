import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PropertyCard from '@/components/common/PropertyCard';
import ReviewsSection from '@/components/common/ReviewsSection';
import { useAgency } from '@/hooks/useAgency';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';

const MOCK_REVIEWS = [
  { rating: 5, author: 'Alexandru M.', date: '2025-03-10', text: 'Exceptional service from start to finish. The team was professional, responsive, and found us the perfect apartment in record time.' },
  { rating: 4, author: 'Ioana P.', date: '2025-02-18', text: 'Very satisfied with the experience. Good communication throughout and transparent pricing. Would recommend to anyone looking in Bucharest.' },
  { rating: 5, author: 'Mihai D.', date: '2025-01-05', text: 'Used them twice now for rentals. Always reliable, honest, and they really listen to what you need. Great agency.' },
  { rating: 3, author: 'Cristina V.', date: '2024-12-20', text: 'Decent overall. The agent was knowledgeable but response times could be faster. The listing photos were accurate which I appreciated.' },
];

const TABS = ['Listings', 'Agents', 'Reviews'];

export default function AgencyDetail() {
  const { id } = useParams();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { isCompared, toggle: toggleCompare } = useCompare();
  const [activeTab, setActiveTab] = useState('Listings');

  const { data: agency, loading: agencyLoading } = useAgency(id);
  const listings = agency?.listings?.slice(0, 9) ?? [];
  const agents = agency?.agents ?? [];

  if (agencyLoading) return <Layout><div className="max-w-7xl mx-auto px-4 py-20 text-center"><p className="text-gray-500 dark:text-gray-400">Loading…</p></div></Layout>;

  if (!agency) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <p className="text-gray-500 dark:text-gray-400">Agency not found.</p>
          <Link to="/agencies" className="text-primary hover:underline mt-2 block">← Back to agencies</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <Link to="/agencies" className="hover:text-primary">Agencies</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">{agency.name}</span>
        </nav>

        {/* Header */}
        <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-6 mb-6 flex items-start gap-5">
          <div className="w-20 h-20 rounded-xl border border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-black flex items-center justify-center shrink-0 overflow-hidden">
            {agency.logo
              ? <img src={agency.logo} alt={agency.name} className="w-full h-full object-contain p-2" />
              : <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 40 }}>business</span>
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{agency.name}</h1>
              {agency.verified && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                  <span className="material-symbols-outlined" style={{ fontSize: 12 }}>verified</span> Verified
                </span>
              )}
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>
              {agency.address || agency.city}
            </p>
            <div className="flex flex-wrap gap-5 mt-3 text-sm">
              {agency.listingCount != null && (
                <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agency.listingCount}</strong> listings</span>
              )}
              {agency.agentCount != null && (
                <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agency.agentCount}</strong> agents</span>
              )}
              {agency.yearsActive && (
                <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agency.yearsActive}</strong> years active</span>
              )}
              {agency.rating && (
                <span className="text-gray-600 dark:text-gray-400">★ <strong className="text-gray-900 dark:text-white">{agency.rating}</strong></span>
              )}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            {agency.phone && (
              <a href={`tel:${agency.phone}`} className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg font-semibold text-sm transition">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>phone</span> Call
              </a>
            )}
            {agency.email && (
              <a href={`mailto:${agency.email}`} className="flex items-center gap-1.5 px-4 py-2 border border-primary text-primary rounded-lg font-semibold text-sm hover:bg-primary/5 transition">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>email</span> Email
              </a>
            )}
          </div>
        </div>

        {/* About */}
        {agency.description && (
          <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5 mb-6">
            <h2 className="font-bold text-gray-900 dark:text-white mb-2">About</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{agency.description}</p>
          </div>
        )}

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
              {tab === 'Listings' && listings.length > 0 && (
                <span className="ml-1.5 text-xs bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">{listings.length}</span>
              )}
              {tab === 'Agents' && agents.length > 0 && (
                <span className="ml-1.5 text-xs bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">{agents.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'Listings' && (
          <div className="space-y-4">
            {listings.length > 0
              ? listings.map(p => <PropertyCard key={p.id} property={p} isSaved={isSaved(p.id)} isCompared={isCompared(p.id)} onSave={toggleSave} onCompare={toggleCompare} />)
              : <p className="text-gray-500 dark:text-gray-400 text-center py-16">No listings from this agency.</p>
            }
          </div>
        )}

        {activeTab === 'Agents' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.length > 0
              ? agents.map(a => (
                  <Link key={a.id} to={`/agent/${a.id}`} className="group bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-4 hover:border-primary/50 transition-all flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                      {a.photo ? <img src={a.photo} alt={a.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-gray-400" style={{ fontSize: 22 }}>person</span></div>}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-primary transition truncate">{a.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{a.listingCount || 0} listings</p>
                      {a.phone && <p className="text-xs text-gray-400 mt-0.5">{a.phone}</p>}
                    </div>
                  </Link>
                ))
              : <p className="text-gray-500 dark:text-gray-400 text-center py-16 col-span-3">No agents listed.</p>
            }
          </div>
        )}

        {activeTab === 'Reviews' && (
          <ReviewsSection reviews={MOCK_REVIEWS} />
        )}
      </div>
    </Layout>
  );
}
