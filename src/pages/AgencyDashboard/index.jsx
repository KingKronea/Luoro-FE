import React, { useState, useMemo } from 'react';
import Layout from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { useAgencies } from '@/hooks/useAgencies';
import { useProperties } from '@/hooks/useProperties';

const TABS = ['Overview', 'Listings', 'Leads', 'Analytics', 'Team', 'Settings'];

const LEAD_STATUSES = ['new', 'contacted', 'viewing', 'negotiating', 'closed'];
const STATUS_LABELS = { new: 'New', contacted: 'Contacted', viewing: 'Viewing', negotiating: 'Negotiating', closed: 'Closed' };
const STATUS_COLORS = {
  new: 'bg-primary/10 text-primary',
  contacted: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600',
  viewing: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600',
  negotiating: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600',
  closed: 'bg-gray-100 dark:bg-gray-800 text-gray-500',
};

const MOCK_LEADS = [
  { id: 1, name: 'Mihai Ionescu', phone: '+40 721 123 456', listing: 'Apt 3 camere Floreasca', date: '2026-07-24', status: 'new' },
  { id: 2, name: 'Elena Popescu', phone: '+40 733 456 789', listing: 'Vila Snagov 5 camere', date: '2026-07-23', status: 'viewing' },
  { id: 3, name: 'Andrei Dumitrescu', phone: '+40 744 789 012', listing: 'Studio Centru', date: '2026-07-22', status: 'contacted' },
  { id: 4, name: 'Maria Constantin', phone: '+40 755 012 345', listing: 'Duplex Pipera', date: '2026-07-21', status: 'negotiating' },
  { id: 5, name: 'Radu Gheorghe', phone: '+40 766 345 678', listing: 'Apt 2 camere Drumul Taberei', date: '2026-07-20', status: 'closed' },
];

const MOCK_TEAM = [
  { id: 1, name: 'Ana Popa', role: 'Senior Agent', listings: 8, leads: 19, avatar: 'A' },
  { id: 2, name: 'Bogdan Mihai', role: 'Agent', listings: 5, leads: 13, avatar: 'B' },
  { id: 3, name: 'Cristina Ene', role: 'Agent', listings: 4, leads: 9, avatar: 'C' },
  { id: 4, name: 'Dan Florescu', role: 'Junior Agent', listings: 2, leads: 5, avatar: 'D' },
];

const CHART_MONTHS = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
const VIEWS_DATA = [1820, 2450, 2100, 3200, 3800, 4812];
const LEADS_DATA = [12, 18, 14, 24, 31, 38];

function SvgLineChart({ data, color, height = 180 }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 100 / (data.length - 1);
  const points = data.map((v, i) => `${i * w},${100 - ((v - min) / range) * 90 + 5}`).join(' ');
  return (
    <svg viewBox={`0 0 100 100`} preserveAspectRatio="none" style={{ height, width: '100%' }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.map((v, i) => (
        <circle
          key={i}
          cx={i * w}
          cy={100 - ((v - min) / range) * 90 + 5}
          r="1.5"
          fill={color}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

export default function AgencyDashboard() {
  const [tab, setTab] = useState('Overview');
  const { data: agenciesData } = useAgencies({ limit: 1 });
  const agency = agenciesData?.data?.[0] ?? null;
  const { data: listingsData } = useProperties({ limit: 6 });
  const listings = listingsData?.data ?? [];

  const [leadStatus, setLeadStatus] = useState('');
  const filteredLeads = useMemo(() =>
    leadStatus ? MOCK_LEADS.filter(l => l.status === leadStatus) : MOCK_LEADS,
    [leadStatus]
  );

  const [settingsTab, setSettingsTab] = useState('agency');
  const [showMapListings, setShowMapListings] = useState(false);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 24 }}>business</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">{agency?.name || 'Agency Dashboard'}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Agency Pro Plan</p>
          </div>
          <Link to="/list-property" className="ml-auto bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
            Add Listing
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition ${tab === t ? 'border-primary text-primary' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >{t}</button>
          ))}
        </div>

        {tab === 'Overview' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Active Listings', value: '24', icon: 'home', sub: '3 pending review' },
                { label: 'Total Views', value: '4,812', icon: 'visibility', sub: 'Last 30 days' },
                { label: 'Leads This Month', value: '38', icon: 'contact_phone', sub: '+12 vs last month' },
                { label: 'Avg. Response Time', value: '2.4h', icon: 'schedule', sub: 'Good' },
              ].map(({ label, value, icon, sub }) => (
                <div key={label} className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{label}</span>
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }}>{icon}</span>
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</p>
                  <p className="text-xs text-gray-500 mt-1">{sub}</p>
                </div>
              ))}
            </div>

            {/* Recent Leads */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">contact_phone</span>
                  Recent Leads
                </h2>
                <button onClick={() => setTab('Leads')} className="text-xs text-primary hover:underline">View all</button>
              </div>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {MOCK_LEADS.slice(0, 3).map(lead => (
                  <div key={lead.id} className="flex items-center justify-between py-3 gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{lead.name[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{lead.name}</p>
                      <p className="text-xs text-gray-500 truncate">{lead.listing}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[lead.status]}`}>
                      {STATUS_LABELS[lead.status]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Listings */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Listings</h2>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {listings.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>home</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{p.title}</p>
                        <p className="text-xs text-gray-500">{p.city} · {p.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">€{(p.price || p.priceNum || 0).toLocaleString()}</p>
                      <span className="text-[10px] text-emerald-600 font-medium">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'Listings' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg">All Listings</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowMapListings(v => !v)}
                  className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg border transition ${showMapListings ? 'border-primary text-primary bg-primary/5' : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'}`}
                >
                  <span className="material-symbols-outlined text-sm">map</span> Map
                </button>
                <Link to="/list-property" className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition">
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span> Add Listing
                </Link>
              </div>
            </div>
            <div className="flex gap-4">
              <div className={`bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden ${showMapListings ? 'flex-1' : 'w-full'}`}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      <th className="px-4 py-3 text-left">Property</th>
                      <th className="px-4 py-3 text-left">City</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3 text-center">Status</th>
                      <th className="px-4 py-3 text-right">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {listings.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                        <td className="px-4 py-3">
                          <Link to={`/property/${p.id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary line-clamp-1">{p.title}</Link>
                          <p className="text-xs text-gray-500 capitalize">{p.type}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{p.city}</td>
                        <td className="px-4 py-3 text-right font-bold text-primary">€{(p.price || p.priceNum || 0).toLocaleString()}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600">Active</span>
                        </td>
                        <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {showMapListings && (
                <div className="w-[40%] shrink-0 rounded-xl overflow-hidden border border-gray-200 dark:border-[#222] bg-gray-100 dark:bg-[#111] flex items-center justify-center" style={{ minHeight: 320 }}>
                  <div className="text-center">
                    <span className="material-symbols-outlined text-gray-300 dark:text-gray-700" style={{ fontSize: 40 }}>map</span>
                    <p className="text-xs text-gray-400 mt-2">Map view</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'Leads' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900 dark:text-white text-lg">Leads / CRM</h2>
            </div>

            {/* Status filter */}
            <div className="flex flex-wrap gap-2">
              {[{ key: '', label: 'All' }, ...LEAD_STATUSES.map(k => ({ key: k, label: STATUS_LABELS[k] }))].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setLeadStatus(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    leadStatus === key
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-gray-200 dark:border-[#374151] text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Status summary */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {LEAD_STATUSES.map(s => {
                const count = MOCK_LEADS.filter(l => l.status === s).length;
                return (
                  <button
                    key={s}
                    onClick={() => setLeadStatus(s)}
                    className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-3 text-center hover:border-primary transition cursor-pointer"
                  >
                    <p className="text-xl font-extrabold text-gray-900 dark:text-white">{count}</p>
                    <p className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 mt-0.5">{STATUS_LABELS[s]}</p>
                  </button>
                );
              })}
            </div>

            {/* Leads table */}
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="px-4 py-3 text-left">Contact</th>
                    <th className="px-4 py-3 text-left">Listing</th>
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredLeads.map(lead => (
                    <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-white">{lead.name}</p>
                        <p className="text-xs text-gray-500">{lead.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 text-xs">{lead.listing}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{lead.date}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[lead.status]}`}>
                          {STATUS_LABELS[lead.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-xs text-primary hover:underline">Contact</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'Analytics' && (
          <div className="space-y-6">
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">Analytics</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Views',       value: '4,812', icon: 'visibility',  sub: 'Last 30 days' },
                { label: 'Unique Visitors',   value: '2,341', icon: 'person',      sub: 'Last 30 days' },
                { label: 'Contact Rate',      value: '2.8%',  icon: 'ads_click',   sub: 'Views → contacts' },
                { label: 'Avg. Listing Age',  value: '18 d',  icon: 'schedule',    sub: 'Before first contact' },
              ].map(({ label, value, icon, sub }) => (
                <div key={label} className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{label}</span>
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }}>{icon}</span>
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{value}</p>
                  <p className="text-xs text-gray-500 mt-1">{sub}</p>
                </div>
              ))}
            </div>

            {/* Views & Leads chart */}
            <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">show_chart</span>
                  Views &amp; Leads Over Time
                </h3>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" /> Views</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Leads</span>
                </div>
              </div>
              {/* Month labels */}
              <div className="flex justify-between text-[10px] text-gray-400 mb-1 px-1">
                {CHART_MONTHS.map(m => <span key={m}>{m}</span>)}
              </div>
              {/* Views line */}
              <div className="mb-1">
                <SvgLineChart data={VIEWS_DATA} color="#2563EB" height={80} />
              </div>
              {/* Leads line (scale separately) */}
              <div>
                <SvgLineChart data={LEADS_DATA} color="#059669" height={60} />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 mt-1 px-1">
                {CHART_MONTHS.map((m, i) => (
                  <span key={m} className="text-center">
                    <span className="block text-gray-600 dark:text-gray-400">{VIEWS_DATA[i].toLocaleString()}</span>
                    <span className="block text-emerald-600">{LEADS_DATA[i]}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'Team' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white text-lg">Team</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage your team — {MOCK_TEAM.length} / 5 sub-accounts used</p>
              </div>
              <button className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 transition">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>person_add</span> Invite Agent
              </button>
            </div>

            {/* Slot bar */}
            <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-4">
              <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                <span>Sub-account slots used</span><span>{MOCK_TEAM.length} / 5</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${(MOCK_TEAM.length / 5) * 100}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MOCK_TEAM.map(member => (
                <div key={member.id} className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="font-bold text-primary text-lg">{member.avatar}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{member.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{member.role}</p>
                    <div className="flex gap-3 mt-2">
                      <div className="bg-gray-50 dark:bg-[#1a1a1a] rounded-lg px-2 py-1">
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">Listings</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{member.listings}</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-[#1a1a1a] rounded-lg px-2 py-1">
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">Leads (30d)</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{member.leads}</p>
                      </div>
                    </div>
                  </div>
                  <button className="text-xs text-gray-400 hover:text-primary transition">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>more_vert</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'Settings' && (
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white text-lg mb-4">Agency Settings</h2>
            <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-800">
              {['agency', 'billing', 'notifications'].map(k => (
                <button
                  key={k}
                  onClick={() => setSettingsTab(k)}
                  className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px capitalize transition ${
                    settingsTab === k
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {k === 'agency' ? 'Agency Profile' : k === 'billing' ? 'Billing' : 'Notifications'}
                </button>
              ))}
            </div>

            {settingsTab === 'agency' && (
              <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
                {[
                  { label: 'Agency Name', defaultValue: agency?.name || '' },
                  { label: 'Website', defaultValue: '' },
                  { label: 'Phone', defaultValue: agency?.phone || '' },
                  { label: 'Email', defaultValue: agency?.email || '' },
                  { label: 'Address', defaultValue: agency?.city || '' },
                ].map(({ label, defaultValue }) => (
                  <div key={label}>
                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">{label}</label>
                    <input
                      className="w-full h-[42px] border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]"
                      defaultValue={defaultValue}
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1 block uppercase">Description</label>
                  <textarea
                    rows={3}
                    className="w-full border border-gray-200 dark:border-[#3a3a3a] rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#1a1a1a] dark:text-white focus:outline-none focus:border-gray-400 dark:focus:border-[#737373]"
                    defaultValue={agency?.description || ''}
                  />
                </div>
                <button className="bg-primary hover:bg-primary-dark text-white px-5 py-2 rounded-lg font-bold text-sm transition">Save Changes</button>
              </div>
            )}

            {settingsTab === 'billing' && (
              <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">Agency Pro Plan</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">€29.99/month · Renews 2026-08-13</p>
                  </div>
                  <Link to="/pricing" className="border border-primary text-primary px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/5 transition">Change Plan</Link>
                </div>
                <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                  <p className="text-sm font-bold text-gray-900 dark:text-white mb-3">Payment Method</p>
                  <div className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <span className="material-symbols-outlined text-gray-400">credit_card</span>
                    <p className="text-sm text-gray-700 dark:text-gray-300">Visa ending in 4242</p>
                    <button className="ml-auto text-xs text-primary hover:underline">Update</button>
                  </div>
                </div>
              </div>
            )}

            {settingsTab === 'notifications' && (
              <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6">
                <p className="text-sm font-bold text-gray-900 dark:text-white mb-4">Agency Notification Preferences</p>
                <div className="space-y-4">
                  {[
                    'New lead received',
                    'Listing status changed',
                    'Team member activity',
                    'Monthly analytics report',
                  ].map(pref => (
                    <div key={pref} className="flex items-center justify-between">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{pref}</p>
                      <input type="checkbox" defaultChecked className="h-4 w-4 accent-primary" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
