import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const PERSONAL_PLANS = [
  {
    id: 'normal',
    name: 'Normal',
    price: 'Free',
    period: 'forever',
    features: [
      { check: true,  text: '5 active listings' },
      { check: true,  text: '30-day duration' },
      { check: true,  text: 'Up to 30 photos' },
      { check: true,  text: 'Basic analytics' },
      { check: true,  text: 'Floor planner' },
      { check: false, text: 'No ad-free experience' },
    ],
    cta: 'Get Started',
    highlight: false,
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '€4.99',
    period: '/ month',
    features: [
      { check: true,  text: '10 active listings' },
      { check: true,  text: '30-day duration' },
      { check: true,  text: 'Up to 30 photos' },
      { check: true,  text: 'Basic analytics' },
      { check: true,  text: 'Bundle discounts' },
      { check: false, text: 'No ad-free experience' },
    ],
    cta: 'Subscribe',
    highlight: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '€14.99',
    period: '/ month',
    features: [
      { check: true, text: '15 active listings' },
      { check: true, text: '30d + 5 extended (45d)' },
      { check: true, text: 'Up to 30 photos' },
      { check: true, text: 'Full funnel analytics' },
      { check: true, text: 'No competitor ads' },
      { check: true, text: 'Bundle discounts' },
    ],
    cta: 'Subscribe',
    highlight: true,
    popular: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '€29.99',
    period: '/ month',
    features: [
      { check: true, text: '25 active listings' },
      { check: true, text: '30d + 5 extended (45d)' },
      { check: true, text: 'Up to 30 photos' },
      { check: true, text: 'Full benchmarks analytics' },
      { check: true, text: 'No competitor ads' },
      { check: true, text: 'Video + 3D tours' },
      { check: true, text: 'Bundle discounts' },
    ],
    cta: 'Subscribe',
    highlight: false,
  },
];

const AGENCY_SLOTS = {
  bucharest: { 20:6.25, 30:5.80, 40:5.40, 50:5.00, 60:4.75, 70:4.55, 80:4.40, 90:4.30, 100:4.25, 150:3.80, 200:3.50, 250:3.35, 300:3.20, 400:3.00, 500:2.80, 750:2.65, 1000:2.50 },
  major:     { 20:3.90, 30:3.60, 40:3.35, 50:3.10, 60:2.95, 70:2.85, 80:2.75, 90:2.70, 100:2.65, 150:2.35, 200:2.20, 250:2.10, 300:2.00, 400:1.88, 500:1.75, 750:1.65, 1000:1.55 },
  rest:      { 20:2.50, 30:2.30, 40:2.15, 50:2.00, 60:1.90, 70:1.82, 80:1.76, 90:1.73, 100:1.70, 150:1.50, 200:1.40, 250:1.33, 300:1.25, 400:1.18, 500:1.10, 750:1.05, 1000:1.00 },
};

const SLOT_OPTIONS = [20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 250, 300, 400, 500, 750, 1000];

const AGENCY_FEATURES = [
  '60-day listing duration', 'Unlimited rotations', 'No competitor ads', 'Full funnel team analytics',
  'CRM tools', 'Agency profile page', 'Branded listings', 'Performance reports',
  'Commission badges', 'Floor planner', 'Sub-accounts (based on slots)', 'Free boost credits (based on slots)',
];

const BOOSTS = {
  A: { 15: 22, 30: 36 },
  B: { 15: 14, 30: 24 },
  C: { 15: 8,  30: 14 },
};

const EXT_TIERS = [
  { t: 1, desc: 'Studios in smaller cities',                              fee: '€0.49' },
  { t: 2, desc: '2–3 room smaller cities, studios major cities',          fee: '€0.99' },
  { t: 3, desc: '2–3 room major cities, small apts Bucharest',            fee: '€1.49' },
  { t: 4, desc: '4+ room major cities, 2–3 room Bucharest',               fee: '€1.99' },
  { t: 5, desc: '4+ room Bucharest, houses Bucharest',                    fee: '€2.49' },
  { t: 6, desc: 'Villas, penthouses, luxury, premium land',               fee: '€3.00' },
];

function PersonalPlans() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
      {PERSONAL_PLANS.map(plan => (
        <div
          key={plan.id}
          className={`bg-white dark:bg-surface-dark rounded-xl p-5 flex flex-col relative ${
            plan.highlight
              ? 'border-2 border-primary'
              : 'border border-gray-200 dark:border-gray-800'
          }`}
        >
          {plan.popular && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Popular
            </div>
          )}
          <div className="flex items-center gap-2 mb-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {plan.name}
            </p>
            {plan.id !== 'normal' && (
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {plan.id}
              </span>
            )}
          </div>
          <p className="text-[28px] font-extrabold text-gray-900 dark:text-white mb-0">{plan.price}</p>
          <p className="text-xs text-gray-400 mb-5">{plan.period}</p>
          <ul className="space-y-2.5 text-sm text-gray-500 dark:text-gray-400 flex-1 mb-6">
            {plan.features.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <span
                  className={`material-symbols-outlined text-sm mt-0.5 ${f.check ? 'text-primary' : 'text-gray-300 dark:text-gray-600'}`}
                >
                  {f.check ? 'check' : 'close'}
                </span>
                <span className={f.check ? '' : 'line-through'}>{f.text}</span>
              </li>
            ))}
          </ul>
          <Link
            to={plan.id === 'normal' ? '/register' : '/checkout'}
            className={`block text-center border-[1.5px] rounded-lg font-bold text-sm transition py-2.5 ${
              plan.highlight
                ? 'bg-primary hover:bg-primary-dark text-white border-primary'
                : 'border-primary text-primary hover:bg-primary/5'
            }`}
          >
            {plan.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}

function AgencyPlans() {
  const [slots, setSlots] = useState(50);

  const rates = useMemo(() => ({
    bucharest: AGENCY_SLOTS.bucharest[slots],
    major: AGENCY_SLOTS.major[slots],
    rest: AGENCY_SLOTS.rest[slots],
  }), [slots]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 mb-6">
        <h2 className="text-[22px] font-bold text-gray-900 dark:text-white mb-2">Agency Plans</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Flexible per-slot pricing based on your region and volume. The more slots, the lower the per-slot price.
        </p>

        <div className="mb-6">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 block">
            Number of Listing Slots
          </label>
          <div className="relative">
            <select
              value={slots}
              onChange={e => setSlots(Number(e.target.value))}
              className="w-full h-[42px] px-3 bg-white dark:bg-elevated-dark border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-gray-500 appearance-none pr-8"
            >
              {SLOT_OPTIONS.map(s => (
                <option key={s} value={s}>{s.toLocaleString()} slots</option>
              ))}
            </select>
            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm pointer-events-none">
              expand_more
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Bucharest', rate: rates.bucharest },
            { label: 'Major Cities', rate: rates.major },
            { label: 'Rest of Romania', rate: rates.rest },
          ].map(({ label, rate }) => (
            <div key={label} className="bg-gray-100 dark:bg-elevated-dark rounded-xl p-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">{label}</p>
              <p className="text-xl font-extrabold text-gray-900 dark:text-white">€{rate?.toFixed(2)}</p>
              <p className="text-[10px] text-gray-400">per slot / month</p>
              <p className="text-sm font-bold text-primary mt-2">€{Math.round((rate || 0) * slots)}/mo</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-sm">discount</span>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
            Bundle discounts:{' '}
            <span className="text-gray-900 dark:text-white">3 months → 10%</span>
            {' · '}
            <span className="text-gray-900 dark:text-white">6 months → 15%</span>
            {' · '}
            <span className="text-gray-900 dark:text-white">12 months → 25%</span>
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6">
        <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">All Agency Plans Include</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {AGENCY_FEATURES.map(f => (
            <div key={f} className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="material-symbols-outlined text-primary text-sm mt-0.5">check</span>
              <span>{f}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link
            to="/contact"
            className="bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-bold text-sm transition inline-flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-sm">email</span> Contact Sales
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Pricing() {
  const [tab, setTab] = useState('personal');

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-10">
          <h1 className="text-[28px] font-extrabold text-gray-900 dark:text-white mb-2">Pricing Plans</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            Choose the plan that fits your needs. Start free, upgrade anytime.
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 p-1 rounded-lg">
            {[['personal', 'Personal'], ['agency', 'Agency']].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-5 py-2 rounded-md text-sm font-semibold transition ${
                  tab === key
                    ? 'bg-primary text-white'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'personal' ? <PersonalPlans /> : <AgencyPlans />}

        {/* Listing Boosts */}
        <div className="max-w-4xl mx-auto mt-14">
          <h2 className="text-[22px] font-bold text-gray-900 dark:text-white mb-2 text-center">Listing Boosts</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6 max-w-xl mx-auto">
            Boost your listing to appear higher in the default "Recommended" sort. Boosts never override user filters or sort preferences.
          </p>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { region: 'Bucharest', tier: 'A' },
              { region: 'Major Cities', tier: 'B' },
              { region: 'Rest of Romania', tier: 'C' },
            ].map(({ region, tier }) => (
              <div key={tier} className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">{region}</p>
                <div className="flex items-center justify-center gap-4 mt-3">
                  <div>
                    <p className="text-lg font-extrabold text-gray-900 dark:text-white">€{BOOSTS[tier][15]}</p>
                    <p className="text-[10px] text-gray-400">15 days</p>
                  </div>
                  <div className="w-px h-8 bg-gray-200 dark:bg-gray-700" />
                  <div>
                    <p className="text-lg font-extrabold text-gray-900 dark:text-white">€{BOOSTS[tier][30]}</p>
                    <p className="text-[10px] text-gray-400">30 days</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Extension Fees */}
        <div className="max-w-4xl mx-auto mt-14">
          <h2 className="text-[22px] font-bold text-gray-900 dark:text-white mb-2 text-center">Listing Extension Fees</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6 max-w-xl mx-auto">
            Extend an expired listing without using a new slot. One-time fee, no auto-renewal.
          </p>
          <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3 text-left">Tier</th>
                  <th className="px-5 py-3 text-left">Property Type</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="text-gray-500 dark:text-gray-400">
                {EXT_TIERS.map(({ t, desc, fee }, i) => (
                  <tr key={t} className={i < EXT_TIERS.length - 1 ? 'border-b border-gray-200 dark:border-gray-800' : ''}>
                    <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{t}</td>
                    <td className="px-5 py-3">{desc}</td>
                    <td className="px-5 py-3 text-right font-bold text-gray-900 dark:text-white">{fee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ CTA */}
        <div className="text-center mt-14">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Have questions about our plans?</p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link
              to="/faq"
              className="border-[1.5px] border-primary text-primary bg-transparent px-5 py-2 rounded-lg font-bold text-sm transition hover:bg-primary/5 inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">help</span> Read FAQ
            </Link>
            <Link
              to="/contact"
              className="border-[1.5px] border-gray-200 dark:border-gray-700 text-gray-500 bg-transparent px-5 py-2 rounded-lg font-bold text-sm transition hover:border-primary hover:text-primary inline-flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">email</span> Contact Us
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
