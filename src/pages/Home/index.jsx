import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { useI18n } from '@/context/I18nContext';
import HeroSearch from './components/HeroSearch';
import NewlyListed from './components/NewlyListed';
import FeaturedAgencies from './components/FeaturedAgencies';

const POPULAR_CITIES = ['București', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Brașov', 'Constanța', 'Sibiu', 'Oradea'];

const PROPERTY_TYPES = [
  { icon: 'apartment', label: 'Apartments', type: 'apartment', count: '2,400+' },
  { icon: 'house', label: 'Houses', type: 'house', count: '1,200+' },
  { icon: 'terrain', label: 'Land', type: 'land', count: '650+' },
  { icon: 'storefront', label: 'Commercial', type: 'commercial', count: '380+' },
];

// TODO: Fetch from backend to sync with actual stats (currently using fake data)
const STATS = [
  { value: '12,400+', label: 'Active Listings', icon: 'apartment' },
  { value: '320+', label: 'Partner Agencies', icon: 'business' },
  { value: '45,000+', label: 'Happy Clients', icon: 'people' },
  { value: '28', label: 'Romanian Cities', icon: 'location_city' },
];

const CTA_FEATURES = [
  { icon: 'chat', title: 'Easier Contact', desc: 'Connect directly with owners in one click.' },
  { icon: 'favorite', title: 'Save Favourite Listings', desc: 'Keep track of properties you love anytime.' },
  { icon: 'notifications', title: 'Price Change Alerts', desc: 'Get notified when prices change on watched properties.' },
  { icon: 'new_releases', title: 'New Listing Alerts', desc: 'First to know when new properties match.' },
];

export default function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <Layout>
      {/* Hero */}
      <div className="relative w-full bg-gray-900 overflow-hidden flex flex-col" style={{ height: 440, paddingTop: 64 }}>
        <img
          alt="Luxury home"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: 0.72 }}
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1ghs7XqNuxQ1RpBdAPkV2e_zyZJxos_l2RiEtXYT-R3YR-1KD4JM08kPez94eCPhlfGkPFfD4GEZlUSRSBqeZiEbtRNe90rSDxK-7KUjBTLjW6HMEDM54AUt9aT78Apo0D1n5JjyaTyjkVVnOHqhBdZmgeKVfjw9_ZJGMoVaT7vxR_AixuDyDjOFPjMLGwEit2bDxGsVLm_0Yw323rUwdMipze6ZkkcGbmi9ohAlk-ftZMUmq-91hdAYN28AwTbjzXeupgAfcfH0"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom,rgba(0,0,0,0.55) 0%,rgba(0,0,0,0.25) 40%,transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-56 bg-gradient-to-t from-background-light dark:from-background-dark to-transparent" />
        <div className="relative z-10 flex-1 flex items-center justify-center px-4" style={{ paddingBottom: 120 }}>
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 tracking-tight drop-shadow-xl">
              Find Your <span className="text-primary italic">Dream</span> Property
            </h1>
            <p className="text-base text-gray-200 max-w-lg mx-auto font-light drop-shadow">
              High performance search for high quality living.
            </p>
          </div>
        </div>
      </div>

      {/* Search card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10" style={{ marginTop: -120, position: 'relative', zIndex: 10 }}>
        <HeroSearch />
      </div>

      {/* Popular cities */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 mt-2">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
          {t('section.popularCities', 'Popular cities')}
        </p>
        <div className="flex flex-wrap gap-2">
          {POPULAR_CITIES.map(city => (
            <button
              key={city}
              onClick={() => navigate(`/search?q=${encodeURIComponent(city)}`)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 dark:bg-surface-dark border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary transition"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Newly listed */}
      <NewlyListed />

      {/* Ad placeholder */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
        <div className="bg-gray-200 dark:bg-surface-dark border border-gray-300 dark:border-gray-700 rounded-lg h-20 flex items-center justify-center text-gray-500 dark:text-gray-500 text-sm font-medium">
          {t('section.adSpace', 'Advertisement Space Available')}
        </div>
      </div>

      {/* CTA: Create account */}
      <div className="bg-white dark:bg-surface-dark border-y border-gray-200 dark:border-gray-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
              {t('cta.title', 'Create Your Luoro Account')}
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {t('cta.subtitle', 'Join thousands who have enhanced their property search.')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 max-w-3xl mx-auto">
            {CTA_FEATURES.map(({ icon, title, desc }) => (
              <div key={icon} className="flex items-start gap-4">
                <div className="bg-primary/10 w-11 h-11 rounded-full text-primary shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined">{icon}</span>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">{t(`cta.${title.replace(/\s+/g, '')}`, title)}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link
              to="/register"
              className="bg-primary hover:bg-primary-dark text-white px-8 py-3 rounded-lg font-bold transition shadow-lg shadow-primary/40 inline-flex items-center gap-2"
            >
              {t('cta.createAccount', 'Create Free Account')}
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Browse by property type — image-overlay cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-extrabold text-center text-gray-900 dark:text-white mb-10">
          {t('section.browseByType', 'Browse by Property Type')}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Apartments', type: 'apartment', count: '2,400+', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&q=80' },
            { label: 'Houses', type: 'house', count: '1,200+', img: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80' },
            { label: 'Land', type: 'land', count: '650+', img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80' },
            { label: 'Commercial', type: 'commercial', count: '380+', img: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80' },
          ].map(({ label, type, count, img }) => (
            <Link
              key={type}
              to={`/search?type=${type}`}
              className="group relative rounded-xl overflow-hidden h-48"
            >
              <img src={img} alt={label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
                <h3 className="font-bold text-lg">{label}</h3>
                <p className="text-sm text-white/80 mt-1">{count} listings</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* App Download section */}
      <div className="bg-white dark:bg-[#111] border-y border-gray-200 dark:border-[#222] py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">
                Take Luoro with you
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Search properties, save favourites, and get notified about price drops — anywhere, anytime.
              </p>
              <div className="flex gap-3 justify-center sm:justify-start">
                <div className="relative group">
                  <a href="#" onClick={e => e.preventDefault()} className="flex items-center gap-2 bg-black text-white px-5 py-3 rounded-xl opacity-80 cursor-default">
                    <svg viewBox="0 0 384 512" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.1-44.6-35.9-2.8-74.3 22.7-93.1 22.7-18.9 0-46.5-21-79.9-20.4-39 1-81.8 26.2-104.9 68.3-46.3 84.8-23 207 20 269 22.2 31.9 49.3 64.4 82 64.4 31 0 43.6-19.1 81.3-19.1 37.7 0 49.3 19 82 19.1 34 0 57.6-28.7 78.4-60.8 14-22 23-45 23-47.3-3.7-1.4-56.7-21.7-56.7-77.5zM228.6 88.5c18.4-23 30.7-52.9 27.6-83.3-25.2 1.3-56.6 17.5-75.7 39.8-16.7 19.3-30.8 50.1-26.7 79.5 28.5 2.1 55.7-13.6 74.8-36z"/></svg>
                    <div className="text-left">
                      <div className="text-[10px] text-gray-400">Download on the</div>
                      <div className="text-sm font-bold">App Store</div>
                    </div>
                  </a>
                  <div className="absolute -top-3 -right-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow border-2 border-white dark:border-black transform rotate-12">Coming Soon</div>
                </div>
                <div className="relative group">
                  <a href="#" onClick={e => e.preventDefault()} className="flex items-center gap-2 bg-black text-white px-5 py-3 rounded-xl opacity-80 cursor-default">
                    <span className="material-symbols-outlined" style={{ fontSize: 22 }}>android</span>
                    <div className="text-left">
                      <div className="text-[10px] text-gray-400">Get it on</div>
                      <div className="text-sm font-bold">Google Play</div>
                    </div>
                  </a>
                  <div className="absolute -top-3 -right-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow border-2 border-white dark:border-black transform rotate-12">Coming Soon</div>
                </div>
              </div>
            </div>
            <div className="w-48 h-48 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary" style={{ fontSize: 80 }}>smartphone</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-primary py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {STATS.map(({ value, label, icon }) => (
              <div key={label}>
                <div className="text-3xl font-extrabold text-white mb-1">{value}</div>
                <div className="text-primary-light text-sm text-white/80">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Agencies */}
      <FeaturedAgencies />
    </Layout>
  );
}
