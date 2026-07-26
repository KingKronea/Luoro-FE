import React from 'react';
import { clsx } from '@/utils/format';

const variants = {
  sale: 'bg-primary/10 text-primary',
  rent: 'bg-emerald-500/10 text-emerald-600',
  new: 'bg-amber-500/10 text-amber-600',
  priceDrop: 'bg-red-500/10 text-red-600',
  featured: 'bg-green-600/10 text-green-700',
  solid: 'bg-primary text-white',
};

export default function Badge({ children, variant = 'sale', className = '' }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
