import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const VALUES = [
  { icon: 'verified', title: 'Transparency', desc: 'Honest, accurate listings with no hidden fees or deceptive practices.' },
  { icon: 'speed', title: 'Performance', desc: 'The fastest property search in Romania, powered by real-time data.' },
  { icon: 'handshake', title: 'Fair Marketplace', desc: 'Equal visibility for every listing — rank earned by quality, not just budget.' },
  { icon: 'lock', title: 'Privacy First', desc: 'Your data is yours. We never sell personal data to third parties.' },
  { icon: 'brush', title: 'Modern Design', desc: 'A clean, fast, accessible interface that respects your time.' },
  { icon: 'support_agent', title: 'Agent Friendly', desc: 'Tools built for professionals — CRM, analytics, and lead management.' },
];

const STATS = [
  { value: '42', label: 'Counties covered' },
  { value: '50+', label: 'Filter options' },
  { value: '4', label: 'Subscription tiers' },
  { value: '100%', label: 'Commission transparency' },
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <div className="bg-white dark:bg-black py-20 text-center border-b border-gray-100 dark:border-[#111]">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">About Luoro.ro</h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto">
          Romania's most innovative real estate platform, built for modern property search.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Mission */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 max-w-3xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>rocket_launch</span>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">Our Mission</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              We believe finding a home should be an exciting journey, not a frustrating ordeal. Luoro.ro combines the best data, technology, and design to help Romanians find their perfect property faster than ever before.
            </p>
          </div>
        </div>

        {/* Values */}
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-8 text-center">Our Values</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map(({ icon, title, desc }) => (
              <div key={title} className="text-center p-6 bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222]">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>{icon}</span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-primary/5 dark:bg-[#111] border border-primary/20 dark:border-[#222] rounded-2xl py-10 px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            {STATS.map(({ value, label }) => (
              <div key={label}>
                <div className="text-3xl font-extrabold text-primary mb-1">{value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-4">Join Luoro.ro</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Whether you're looking for your dream home or want to list your property, we're here to help.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/search" className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-bold text-sm transition">Browse Properties</Link>
            <Link to="/contact" className="border border-primary text-primary hover:bg-primary/5 px-6 py-3 rounded-lg font-bold text-sm transition">Contact Us</Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
