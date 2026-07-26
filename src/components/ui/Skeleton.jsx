import React from 'react';
import { clsx } from '@/utils/format';

export default function Skeleton({ className = '', rows = 1, height = 'h-4' }) {
  return (
    <div className={clsx('animate-pulse', className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={clsx('bg-gray-200 dark:bg-gray-700 rounded', height, i < rows - 1 && 'mb-2')}
        />
      ))}
    </div>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="animate-pulse bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden flex">
      <div className="w-56 shrink-0 bg-gray-200 dark:bg-gray-700" />
      <div className="flex-1 p-4 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full" />
        <div className="flex gap-2">
          {[1, 2, 3].map(i => <div key={i} className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />)}
        </div>
      </div>
    </div>
  );
}
