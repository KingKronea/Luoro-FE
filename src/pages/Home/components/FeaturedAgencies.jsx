import React from 'react';
import { Link } from 'react-router-dom';
import { useAgencies } from '@/hooks/useAgencies';
import { useI18n } from '@/context/I18nContext';

function AgencyCard({ a }) {
  return (
    <Link
      to={`/agency/${a.id}`}
      className="group bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-primary/50 transition-all flex flex-col items-center text-center gap-3"
    >
      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-black border border-gray-200 dark:border-gray-800 flex items-center justify-center shrink-0">
        {a.logo ? (
          <img src={a.logo} alt={a.name} className="w-full h-full object-contain p-1" />
        ) : (
          <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 32 }}>business</span>
        )}
      </div>
      <div>
        <h3 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-primary transition-colors">
          {a.name}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{a.city || a.location}</p>
        {a.listingCount != null && (
          <p className="text-xs text-primary font-semibold mt-1">{a.listingCount} listings</p>
        )}
      </div>
      {a.verified && (
        <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
          <span className="material-symbols-outlined" style={{ fontSize: 12 }}>verified</span>
          Verified
        </div>
      )}
    </Link>
  );
}

export default function FeaturedAgencies() {
  const { t } = useI18n();
  const { data } = useAgencies({ limit: 6 });
  const agencies = data?.data ?? [];

  if (!agencies.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {t('section.featuredAgencies', 'Featured Agencies')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {t('section.featuredAgenciesDesc', 'Partner with the most trusted real estate professionals.')}
          </p>
        </div>
        <Link to="/agencies" className="text-primary hover:text-primary-dark font-medium flex items-center gap-1 text-sm">
          <span>{t('section.viewAll', 'View All')}</span>
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {agencies.map(a => <AgencyCard key={a.id} a={a} />)}
      </div>
    </section>
  );
}
