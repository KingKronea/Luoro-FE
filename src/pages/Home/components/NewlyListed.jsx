import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProperties } from '@/hooks/useProperties';
import { useCurrency } from '@/context/CurrencyContext';
import { useI18n } from '@/context/I18nContext';
import { relativeDate } from '@/utils/format';
import Badge from '@/components/ui/Badge';

function FeaturedCard({ p }) {
  const { format } = useCurrency();
  const posted = relativeDate(p.listedDate);

  const badgeVariant = p.status === 'New' ? 'new'
    : p.mode === 'rent' ? 'rent'
    : p.status === 'Price Drop' ? 'priceDrop'
    : 'sale';

  const badgeLabel = p.status === 'New' ? 'New'
    : p.mode === 'rent' ? 'For Rent'
    : p.status === 'Price Drop' ? 'Price Drop'
    : 'For Sale';

  return (
    <Link
      to={`/property/${p.id}`}
      className="group bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:border-primary/50 transition-all duration-300 block"
    >
      <div className="relative h-52 overflow-hidden">
        <div className="absolute top-2 left-2 z-10">
          <Badge variant={badgeVariant}>{badgeLabel}</Badge>
        </div>
        {p.photos && p.photos.length > 1 && (
          <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 bg-black/60 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>photo_library</span>
            {p.photos.length}
          </div>
        )}
        <img
          src={p.photo}
          alt={p.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <div className="p-4">
        <h3 className="text-base font-bold text-gray-900 dark:text-white truncate w-full group-hover:text-primary transition-colors leading-tight">
          {p.title}
        </h3>
        <span className="text-primary font-extrabold text-lg whitespace-nowrap mt-0.5 block">
          {format(p.priceNum)}{p.mode === 'rent' ? '/mo' : ''}
        </span>
        <p className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1 mt-2 mb-1">
          <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>
          {p.address}
        </p>
        {posted && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1 mb-3">
            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>schedule</span>
            Posted {posted}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { icon: 'bed', label: `${p.rooms} Rms` },
            { icon: 'bathtub', label: `${p.bathrooms || 1} Bths` },
            { icon: 'square_foot', label: p.surfaceStr || `${p.area} m²` },
          ].map(({ icon, label }) => (
            <div key={icon} className="flex items-center gap-1 text-[10px] font-medium bg-gray-100 dark:bg-black text-gray-700 dark:text-gray-300 px-2 py-1 rounded border border-gray-200 dark:border-gray-800">
              <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 13 }}>{icon}</span>
              {label}
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}

export default function NewlyListed() {
  const { t } = useI18n();

  const { data } = useProperties({ sort: 'newest', limit: 6 });
  const properties = data?.data ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-14">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            {t('section.newlyListed', 'Newly Listed Properties')}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {t('section.newlyListedDesc', 'Check out the latest additions to our portfolio.')}
          </p>
        </div>
        <Link to="/search" className="text-primary hover:text-primary-dark font-medium flex items-center gap-1 text-sm">
          <span>{t('section.viewAll', 'View All')}</span>
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {properties.map(p => <FeaturedCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
