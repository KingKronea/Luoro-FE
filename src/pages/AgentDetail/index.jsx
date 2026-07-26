import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PropertyCard from '@/components/common/PropertyCard';
import ReviewsSection from '@/components/common/ReviewsSection';
import { useAgent } from '@/hooks/useAgent';
import { useProperties } from '@/hooks/useProperties';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useCompare } from '@/hooks/useCompare';

const MOCK_REVIEWS = [
  { rating: 5, author: 'Maria C.', date: '2025-03-05', text: 'Absolutely wonderful agent. Found us our dream apartment in just 2 weeks. Very professional and always available to answer questions.' },
  { rating: 4, author: 'Andrei P.', date: '2025-02-10', text: 'Great experience overall. Knowledgeable about the local market, negotiated well on our behalf. Would use again.' },
  { rating: 5, author: 'Elena R.', date: '2024-12-18', text: 'Third time working with this agent — always reliable and honest. Highly recommend.' },
  { rating: 4, author: 'Dan M.', date: '2024-11-22', text: 'Professional and responsive. Made the whole buying process much less stressful. Small delays on paperwork but handled smoothly.' },
];

const TABS = ['Listings', 'Reviews'];

export default function AgentDetail() {
  const { id } = useParams();
  const { isSaved, toggle: toggleSave } = useSavedProperties();
  const { isCompared, toggle: toggleCompare } = useCompare();
  const [activeTab, setActiveTab] = useState('Listings');

  const { data: agent, loading: agentLoading } = useAgent(id);
  const { data: listingsData } = useProperties(id ? { agentId: id, limit: 6 } : null);
  const listings = listingsData?.data ?? [];

  if (agentLoading) return <Layout><div className="max-w-7xl mx-auto px-4 py-20 text-center"><p className="text-gray-500 dark:text-gray-400">Loading…</p></div></Layout>;

  if (!agent) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 dark:text-gray-400">Agent not found.</p>
        <Link to="/" className="text-primary hover:underline mt-2 block">← Home</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile */}
        <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-6 mb-6 flex items-start gap-5">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
            {agent.photo
              ? <img src={agent.photo} alt={agent.name} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-gray-400" style={{ fontSize: 40 }}>person</span></div>
            }
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">{agent.name}</h1>
            {agent.agency && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{agent.agency}</p>}
            {agent.city && (
              <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>{agent.city}
              </p>
            )}
            <div className="flex gap-5 mt-3 text-sm flex-wrap">
              {agent.listingCount != null && <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agent.listingCount}</strong> listings</span>}
              {agent.transactionsCount != null && <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agent.transactionsCount}</strong> transactions</span>}
              {agent.rating && <span className="text-gray-600 dark:text-gray-400">★ <strong className="text-gray-900 dark:text-white">{agent.rating}</strong></span>}
              {agent.yearsActive && <span className="text-gray-600 dark:text-gray-400"><strong className="text-gray-900 dark:text-white">{agent.yearsActive}</strong> yrs exp.</span>}
            </div>
            {agent.bio && <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 leading-relaxed">{agent.bio}</p>}
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            {agent.phone && (
              <a href={`tel:${agent.phone}`} className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-dark transition">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>phone</span>Call
              </a>
            )}
            {agent.email && (
              <a href={`mailto:${agent.email}`} className="flex items-center gap-1.5 px-4 py-2 border border-primary text-primary rounded-lg text-sm font-semibold hover:bg-primary/5 transition">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>email</span>Email
              </a>
            )}
          </div>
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
              {tab === 'Listings' && listings.length > 0 && (
                <span className="ml-1.5 text-xs bg-gray-100 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">{listings.length}</span>
              )}
            </button>
          ))}
        </div>

        {activeTab === 'Listings' && (
          <div className="space-y-4">
            {listings.length > 0
              ? listings.map(p => <PropertyCard key={p.id} property={p} isSaved={isSaved(p.id)} isCompared={isCompared(p.id)} onSave={toggleSave} onCompare={toggleCompare} />)
              : <p className="text-gray-500 dark:text-gray-400 text-center py-16">No active listings from this agent.</p>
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
