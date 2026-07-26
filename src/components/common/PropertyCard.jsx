import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import { useCurrency } from '@/context/CurrencyContext';
import { relativeDate, clsx } from '@/utils/format';

function SpecPill({ icon, label }) {
  return (
    <div className="flex items-center gap-1 text-[10px] font-medium bg-gray-100 dark:bg-black text-gray-700 dark:text-gray-300 px-2 py-1 rounded border border-gray-200 dark:border-gray-800">
      <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 13 }}>{icon}</span>
      {label}
    </div>
  );
}

function statusBadgeVariant(p) {
  if (p.status === 'New') return 'new';
  if (p.mode === 'rent') return 'rent';
  if (p.status === 'Price Drop') return 'priceDrop';
  return 'sale';
}

function statusLabel(p) {
  if (p.status === 'New') return 'New';
  if (p.mode === 'rent') return 'For Rent';
  if (p.status === 'Price Drop') return 'Price Drop';
  return 'For Sale';
}

export default function PropertyCard({
  property: p,
  isSaved,
  isCompared,
  onSave,
  onCompare,
  layout = 'horizontal',
}) {
  const { format } = useCurrency();
  const posted = relativeDate(p.listedDate);
  const isHorizontal = layout === 'horizontal';

  return (
    <div
      data-prop-id={p.id}
      className={clsx(
        'group bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800',
        'hover:border-primary/50 transition-all duration-200',
        isHorizontal ? 'flex sm:flex-row flex-col overflow-hidden' : 'flex flex-col overflow-hidden'
      )}
    >
      {/* Image */}
      <Link
        to={`/property/${p.id}`}
        className={clsx(
          'relative shrink-0 overflow-hidden block',
          isHorizontal ? 'sm:w-56 w-full h-44 sm:h-auto sm:rounded-none rounded-t-xl' : 'w-full h-52 rounded-t-xl'
        )}
      >
        <div className="absolute top-2 left-2 z-10">
          <Badge variant={statusBadgeVariant(p)}>{statusLabel(p)}</Badge>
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
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Content */}
      <div className="flex flex-col justify-between p-4 flex-1 min-w-0">
        <div>
          <Link to={`/property/${p.id}`}>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-primary transition-colors">
              {p.title}
            </h3>
          </Link>
          <span className="text-primary font-extrabold text-base block mt-0.5">
            {format(p.priceNum)}{p.mode === 'rent' ? '/mo' : ''}
          </span>
          <p className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined" style={{ fontSize: 12 }}>location_on</span>
            {p.address}
          </p>
          {posted && (
            <p className="text-[11px] text-gray-400 dark:text-gray-500 flex items-center gap-1 mt-0.5">
              <span className="material-symbols-outlined" style={{ fontSize: 12 }}>schedule</span>
              Posted {posted}
            </p>
          )}

          {/* Spec pills */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <SpecPill icon="bed" label={`${p.rooms} Rms`} />
            <SpecPill icon="bathtub" label={`${p.bathrooms || 1} Bths`} />
            <SpecPill icon="square_foot" label={p.surfaceStr || `${p.area} m²`} />
            {p.type === 'house' && p.lotSize && <SpecPill icon="landscape" label={`${p.lotSize} m²`} />}
            {p.type !== 'house' && <SpecPill icon="layers" label={`${p.floor ?? '-'}/${p.totalFloors ?? '-'}`} />}
          </div>
        </div>

        {/* Action row */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={() => onSave?.(p.id)}
            className={clsx('save-btn px-2 rounded-lg', isSaved && 'btn-active')}
            title={isSaved ? 'Unsave' : 'Save'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>
              favorite
            </span>
          </button>
          <button
            onClick={() => onCompare?.(p)}
            className={clsx('compare-btn px-2 rounded-lg text-xs', isCompared && 'compare-active')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>compare_arrows</span>
            Compare
          </button>
          <Link
            to={`/property/${p.id}`}
            className="contact-agent-btn ml-auto px-3 rounded-lg text-xs font-semibold flex items-center gap-1"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>phone</span>
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
