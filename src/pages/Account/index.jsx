import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useSavedProperties } from '@/hooks/useSavedProperties';
import { useSaved } from '@/hooks/useSaved';
import { useAuth } from '@/context/AuthContext';

const TABS = [
  { key: 'overview',     label: 'Overview',          icon: 'dashboard' },
  { key: 'listings',     label: 'My Listings',        icon: 'home' },
  { key: 'rentals',      label: 'Rentals',            icon: 'key' },
  { key: 'saved',        label: 'Saved',              icon: 'favorite' },
  { key: 'recent',       label: 'Recently Viewed',    icon: 'history' },
  { key: 'searches',     label: 'Saved Searches',     icon: 'saved_search' },
  { key: 'messages',     label: 'Messages',           icon: 'chat' },
  { key: 'notifications',label: 'Notifications',      icon: 'notifications' },
  { key: 'subscription', label: 'Subscription',       icon: 'workspace_premium' },
  { key: 'billing',      label: 'Billing',            icon: 'receipt_long' },
  { key: 'wallet',       label: 'Wallet',             icon: 'account_balance_wallet' },
  { key: 'settings',     label: 'Settings',           icon: 'settings' },
];

const MOCK_SEARCHES = [
  { id: 1, label: 'Apartments in București', filters: '2+ rooms · €100k–€200k · 50m²+', alert: true },
  { id: 2, label: 'Houses in Cluj-Napoca', filters: '3+ rooms · €150k–€300k', alert: false },
  { id: 3, label: 'Studio in Timișoara', filters: '1 room · €50k–€90k', alert: true },
];

const MOCK_THREADS = [
  { id: 1, name: 'Ionuț Popescu', role: 'Agent', subject: 'Re: Apartament 3 camere Floreasca', preview: 'Bună ziua, vă pot oferi o vizionare...', time: '2h ago', unread: true },
  { id: 2, name: 'Ana Maria', role: 'Owner', subject: 'Vila Snagov 5 camere', preview: 'Da, proprietatea este disponibilă...', time: '1d ago', unread: false },
];

const MOCK_COLLECTIONS = [
  { id: 1, name: 'Beach Homes', count: 4, icon: 'beach_access' },
  { id: 2, name: 'City Apartments', count: 8, icon: 'apartment' },
];

const NOTIFICATION_PREFS = [
  { key: 'price_drop', label: 'Price drops on saved properties', sub: 'Get notified when prices change' },
  { key: 'new_listing', label: 'New listings matching searches', sub: 'When a property matches your saved searches' },
  { key: 'messages', label: 'New messages', sub: 'When agents or owners reply' },
  { key: 'listing_status', label: 'Listing status updates', sub: 'When your listings are approved, viewed, etc.' },
];

const PRIVACY_SETTINGS = [
  { key: 'show_phone', label: 'Show phone number on listings', sub: 'Visible to potential buyers/renters' },
  { key: 'show_profile', label: 'Public profile', sub: 'Allow others to find your account' },
  { key: 'data_analytics', label: 'Contribute to analytics', sub: 'Help improve Luoro with anonymized data' },
];

function EmptyState({ icon, title, sub, cta }) {
  return (
    <div className="py-16 text-center">
      <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 64 }}>{icon}</span>
      <p className="text-gray-600 dark:text-gray-300 font-bold mt-4">{title}</p>
      {sub && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
      {cta && <div className="mt-4">{cta}</div>}
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-center">
      <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>{icon}</span>
      <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
    >
      <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : 'translate-x-1'}`} />
    </button>
  );
}

export default function Account() {
  const [tab, setTab] = useState('overview');
  const { saved } = useSavedProperties();
  const { isAuthenticated } = useAuth();
  const { data: savedProperties } = useSaved(isAuthenticated);

  // Saved sub-view
  const [savedView, setSavedView] = useState('saved');

  // Analytics panel in My Listings
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Messages
  const [activeThread, setActiveThread] = useState(null);

  // Saved searches alert toggles
  const [searches, setSearches] = useState(MOCK_SEARCHES);
  const toggleAlert = (id) => setSearches(prev =>
    prev.map(s => s.id === id ? { ...s, alert: !s.alert } : s)
  );

  // Settings sub-tabs
  const [settingsTab, setSettingsTab] = useState('profile');

  // Notification prefs
  const [notifPrefs, setNotifPrefs] = useState(() =>
    Object.fromEntries(NOTIFICATION_PREFS.map(p => [p.key, true]))
  );
  const [privacyPrefs, setPrivacyPrefs] = useState(() =>
    Object.fromEntries(PRIVACY_SETTINGS.map(p => [p.key, false]))
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="md:w-56 shrink-0">
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-4 mb-4 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>person</span>
              </div>
              <p className="font-bold text-gray-900 dark:text-white text-sm">My Account</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">user@luoro.ro</p>
            </div>

            <nav className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              {TABS.map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition border-l-2 ${
                    tab === key
                      ? 'bg-primary/5 text-primary border-primary'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 border-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{icon}</span>
                  {label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 min-w-0">

            {/* Overview */}
            {tab === 'overview' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Dashboard</h1>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <StatCard icon="home"       label="My Listings"   value="0" />
                  <StatCard icon="favorite"   label="Saved"         value={String(saved.size)} />
                  <StatCard icon="visibility" label="Profile Views" value="—" />
                  <StatCard icon="chat"       label="Messages"      value={String(MOCK_THREADS.filter(t => t.unread).length)} />
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex items-center gap-4">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>add_circle</span>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 dark:text-white">List your first property</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Reach thousands of potential buyers and renters for free</p>
                  </div>
                  <Link to="/list-property" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold transition shrink-0">
                    List Property
                  </Link>
                </div>
              </div>
            )}

            {/* My Listings */}
            {tab === 'listings' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">My Listings</h1>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowAnalytics(v => !v)}
                      className="flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark transition"
                    >
                      <span className="material-symbols-outlined text-sm">analytics</span>
                      {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
                    </button>
                    <Link to="/list-property" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1.5">
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Listing
                    </Link>
                  </div>
                </div>

                {/* Analytics panel */}
                {showAnalytics && (
                  <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 mb-5">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-primary">analytics</span>
                      Analytics Overview
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Total Views', value: '—' },
                        { label: 'Saves', value: '—' },
                        { label: 'Contact Rate', value: '—' },
                      ].map(({ label, value }) => (
                        <div key={label} className="text-center bg-gray-50 dark:bg-[#1a1a1a] rounded-xl p-3">
                          <p className="text-xl font-extrabold text-gray-900 dark:text-white">{value}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-600 text-center mt-3">Analytics available once you have active listings</p>
                  </div>
                )}

                {/* Slot indicator */}
                <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-4 mb-5 flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                      <span>Listing slots used</span><span>0 / 5</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: '0%' }} />
                    </div>
                  </div>
                  <Link to="/pricing" className="text-xs font-bold text-primary hover:underline shrink-0">Upgrade</Link>
                </div>
                <EmptyState
                  icon="home"
                  title="No listings yet"
                  sub="Your published properties will appear here."
                  cta={<Link to="/list-property" className="text-primary hover:underline text-sm">List your first property →</Link>}
                />
              </div>
            )}

            {/* Rentals */}
            {tab === 'rentals' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Rentals</h1>
                <EmptyState
                  icon="key"
                  title="No active rentals"
                  sub="Properties you're renting out or currently renting will appear here."
                />
              </div>
            )}

            {/* Saved */}
            {tab === 'saved' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                    Saved Properties ({savedProperties.length})
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">12 properties across {MOCK_COLLECTIONS.length} collections</p>
                </div>

                {/* Sub-tabs */}
                <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-800">
                  {[
                    { key: 'saved', label: 'Saved' },
                    { key: 'collections', label: 'Collections' },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setSavedView(key)}
                      className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition ${
                        savedView === key
                          ? 'border-primary text-primary'
                          : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {savedView === 'saved' && (
                  savedProperties.length === 0 ? (
                    <EmptyState
                      icon="favorite_border"
                      title="No saved properties yet"
                      cta={<Link to="/search" className="text-primary hover:underline text-sm">Browse properties →</Link>}
                    />
                  ) : (
                    <div className="space-y-4">
                      {savedProperties.map(p => (
                        <Link
                          key={p.id}
                          to={`/property/${p.id}`}
                          className="flex items-center gap-4 bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-3 hover:border-primary/50 transition"
                        >
                          <img src={p.photo} alt={p.title} className="w-20 h-14 object-cover rounded-lg shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-gray-900 dark:text-white text-sm truncate">{p.title}</p>
                            <p className="text-primary font-bold text-sm">€{p.priceNum?.toLocaleString()}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{p.address}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )
                )}

                {savedView === 'collections' && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Organise your saved properties into collections</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {MOCK_COLLECTIONS.map(col => (
                        <button key={col.id} className="group bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center hover:border-primary transition">
                          <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>{col.icon}</span>
                          <p className="font-bold text-gray-900 dark:text-white text-sm mt-2">{col.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{col.count} properties</p>
                        </button>
                      ))}
                      {/* New collection */}
                      <button className="group border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center hover:border-primary transition">
                        <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 group-hover:text-primary transition" style={{ fontSize: 32 }}>add_circle</span>
                        <p className="text-xs font-semibold text-gray-400 group-hover:text-primary transition mt-2">New Collection</p>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Recently Viewed */}
            {tab === 'recent' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Recently Viewed</h1>
                <EmptyState
                  icon="history"
                  title="No recently viewed properties"
                  sub="Properties you browse will appear here."
                  cta={<Link to="/search" className="text-primary hover:underline text-sm">Browse properties →</Link>}
                />
              </div>
            )}

            {/* Saved Searches */}
            {tab === 'searches' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Saved Searches</h1>
                  <Link to="/search" className="flex items-center gap-1.5 text-xs font-bold border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 px-3 py-1.5 rounded-lg hover:border-primary hover:text-primary transition">
                    <span className="material-symbols-outlined text-sm">add_alert</span> New Alert
                  </Link>
                </div>
                {searches.length === 0 ? (
                  <EmptyState
                    icon="saved_search"
                    title="No saved searches"
                    sub="Save a search from the search page to get alerts for new listings."
                    cta={<Link to="/search" className="text-primary hover:underline text-sm">Go to search →</Link>}
                  />
                ) : (
                  <div className="space-y-3">
                    {searches.map(s => (
                      <div key={s.id} className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center gap-4">
                        <span className="material-symbols-outlined text-primary shrink-0" style={{ fontSize: 22 }}>saved_search</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 dark:text-white text-sm">{s.label}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{s.filters}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${s.alert ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                            <span className="material-symbols-outlined" style={{ fontSize: 10 }}>{s.alert ? 'notifications_active' : 'notifications_off'}</span>
                            {s.alert ? 'On' : 'Off'}
                          </span>
                          <Toggle checked={s.alert} onChange={() => toggleAlert(s.id)} />
                          <Link to={`/search`} className="text-xs text-primary hover:underline">View</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            {tab === 'messages' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Messages</h1>
                {MOCK_THREADS.length === 0 ? (
                  <EmptyState
                    icon="chat"
                    title="No messages yet"
                    sub="When you contact an agent or receive inquiries, conversations appear here."
                  />
                ) : (
                  <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                    {activeThread === null ? (
                      <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {MOCK_THREADS.map(thread => (
                          <button
                            key={thread.id}
                            onClick={() => setActiveThread(thread.id)}
                            className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition text-left"
                          >
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-sm font-bold text-primary">{thread.name[0]}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className={`text-sm font-bold text-gray-900 dark:text-white ${thread.unread ? '' : 'font-medium'}`}>{thread.name}</p>
                                <span className="text-xs text-gray-400 shrink-0">{thread.time}</span>
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{thread.subject}</p>
                              <p className="text-xs text-gray-400 dark:text-gray-600 truncate mt-0.5">{thread.preview}</p>
                            </div>
                            {thread.unread && <div className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800">
                          <button onClick={() => setActiveThread(null)} className="text-gray-400 hover:text-primary transition">
                            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_back</span>
                          </button>
                          <p className="font-bold text-gray-900 dark:text-white text-sm">
                            {MOCK_THREADS.find(t => t.id === activeThread)?.name}
                          </p>
                        </div>
                        <div className="p-6 min-h-[200px] text-center">
                          <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 40 }}>chat_bubble</span>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                            {MOCK_THREADS.find(t => t.id === activeThread)?.preview}
                          </p>
                        </div>
                        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a reply…"
                            className="flex-1 h-10 px-3 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-primary"
                          />
                          <button className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold transition">
                            Send
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Notifications */}
            {tab === 'notifications' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Notifications</h1>
                <EmptyState
                  icon="notifications_none"
                  title="No notifications"
                  sub="Price changes, new listings matching your searches, and system messages will appear here."
                />
              </div>
            )}

            {/* Subscription */}
            {tab === 'subscription' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Subscription</h1>
                <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 mb-5">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 32 }}>workspace_premium</span>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">Normal Plan</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Free — 5 listing slots, 30-day duration</p>
                    </div>
                  </div>
                  <Link to="/pricing" className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-lg font-bold text-sm transition inline-block">
                    Upgrade Plan
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { name: 'Plus', price: '€4.99/mo', listings: '10 listings' },
                    { name: 'Pro', price: '€14.99/mo', listings: '15 listings', popular: true },
                    { name: 'Premium', price: '€29.99/mo', listings: '25 listings' },
                  ].map(plan => (
                    <div key={plan.name} className={`border rounded-xl p-4 text-center ${plan.popular ? 'border-primary' : 'border-gray-200 dark:border-gray-800'} bg-white dark:bg-surface-dark`}>
                      <p className="font-bold text-gray-900 dark:text-white">{plan.name}</p>
                      <p className="text-primary font-bold text-lg mt-1">{plan.price}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{plan.listings}</p>
                      <Link to="/checkout" className={`mt-3 block text-center py-2 rounded-lg text-sm font-bold transition ${plan.popular ? 'bg-primary text-white hover:bg-primary-dark' : 'border border-primary text-primary hover:bg-primary/5'}`}>Select</Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Billing */}
            {tab === 'billing' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Billing</h1>
                <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Balance</p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-0.5">€0.00</p>
                  </div>
                  <button className="border border-primary text-primary px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/5 transition">Top Up</button>
                </div>
                <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                    <p className="font-bold text-gray-900 dark:text-white text-sm">Transaction History</p>
                  </div>
                  <EmptyState icon="receipt_long" title="No transactions yet" sub="Your payment history will appear here." />
                </div>
              </div>
            )}

            {/* Wallet */}
            {tab === 'wallet' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Wallet</h1>
                <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 text-center mb-5">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 40 }}>account_balance_wallet</span>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">€0.00</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Available balance</p>
                  <div className="flex justify-center gap-3 mt-4">
                    <button className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg text-sm font-bold transition">Add Funds</button>
                    <button className="border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 px-5 py-2 rounded-lg text-sm font-bold hover:border-primary hover:text-primary transition">Withdraw</button>
                  </div>
                </div>
              </div>
            )}

            {/* Settings */}
            {tab === 'settings' && (
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Account Settings</h1>

                {/* Settings sub-tabs */}
                <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
                  {[
                    { key: 'profile', label: 'Profile' },
                    { key: 'security', label: 'Security' },
                    { key: 'notifications', label: 'Notifications' },
                    { key: 'privacy', label: 'Privacy' },
                    { key: 'preferences', label: 'Preferences' },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => setSettingsTab(key)}
                      className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px whitespace-nowrap transition ${
                        settingsTab === key
                          ? 'border-primary text-primary'
                          : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {settingsTab === 'profile' && (
                  <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Full Name</label>
                      <input className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" defaultValue="My Account" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Email</label>
                      <input type="email" className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" defaultValue="user@luoro.ro" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Phone</label>
                      <input type="tel" className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" placeholder="+40 7xx xxx xxx" />
                    </div>
                    <button className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg font-bold text-sm transition">Save Changes</button>
                  </div>
                )}

                {settingsTab === 'security' && (
                  <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Change Password</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Current Password</label>
                        <input type="password" className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">New Password</label>
                        <input type="password" className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Confirm New Password</label>
                        <input type="password" className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]" />
                      </div>
                      <button className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg font-bold text-sm transition">Update Password</button>
                    </div>
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-5">
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Two-Factor Authentication</h3>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">SMS verification</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Add an extra layer of security to your account</p>
                        </div>
                        <Toggle checked={false} onChange={() => {}} />
                      </div>
                    </div>
                    <div className="border-t border-gray-100 dark:border-gray-800 pt-5">
                      <h3 className="text-sm font-bold text-red-600 mb-3">Danger Zone</h3>
                      <button className="border border-red-200 dark:border-red-900 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition">
                        Delete Account
                      </button>
                    </div>
                  </div>
                )}

                {settingsTab === 'notifications' && (
                  <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
                    <div className="space-y-4">
                      {NOTIFICATION_PREFS.map(pref => (
                        <div key={pref.key} className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{pref.label}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pref.sub}</p>
                          </div>
                          <Toggle
                            checked={notifPrefs[pref.key]}
                            onChange={v => setNotifPrefs(prev => ({ ...prev, [pref.key]: v }))}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {settingsTab === 'privacy' && (
                  <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4">Privacy Settings</h3>
                    <div className="space-y-4">
                      {PRIVACY_SETTINGS.map(pref => (
                        <div key={pref.key} className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{pref.label}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{pref.sub}</p>
                          </div>
                          <Toggle
                            checked={privacyPrefs[pref.key]}
                            onChange={v => setPrivacyPrefs(prev => ({ ...prev, [pref.key]: v }))}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-100 dark:border-gray-800 mt-5 pt-5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        For GDPR data requests, visit our{' '}
                        <Link to="/gdpr" className="text-primary hover:underline">GDPR Rights page</Link>.
                      </p>
                    </div>
                  </div>
                )}

                {settingsTab === 'preferences' && (
                  <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Display Preferences</h3>
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Language</label>
                      <select className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white">
                        <option>English</option>
                        <option>Română</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Currency</label>
                      <select className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white">
                        <option>EUR (€)</option>
                        <option>RON (lei)</option>
                        <option>USD ($)</option>
                        <option>GBP (£)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Default Search View</label>
                      <select className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white">
                        <option>List + Map</option>
                        <option>List only</option>
                        <option>Map only</option>
                        <option>Grid</option>
                      </select>
                    </div>
                    <button className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg font-bold text-sm transition">Save Preferences</button>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </Layout>
  );
}
