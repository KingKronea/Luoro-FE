import React, { useState } from 'react';

function StarRow({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className="material-symbols-outlined text-yellow-400"
          style={{ fontSize: 16, fontVariationSettings: i <= Math.round(rating) ? "'FILL' 1" : "'FILL' 0" }}
        >
          star
        </span>
      ))}
    </div>
  );
}

export default function ReviewsSection({ reviews = [] }) {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [expanded, setExpanded] = useState({});

  if (!reviews.length) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400 text-sm">
        No reviews yet.
      </div>
    );
  }

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const bars = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => Math.round(r.rating) === star).length,
  }));

  const filtered = reviews
    .filter(r => filter === 'all' || String(Math.round(r.rating)) === filter)
    .sort((a, b) => sort === 'newest'
      ? new Date(b.date) - new Date(a.date)
      : sort === 'highest' ? b.rating - a.rating : a.rating - b.rating
    );

  return (
    <div className="space-y-6">
      {/* Aggregate */}
      <div className="flex flex-col sm:flex-row gap-6">
        <div className="flex flex-col items-center justify-center bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-6 min-w-[140px]">
          <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{avg.toFixed(1)}</span>
          <StarRow rating={avg} />
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">{reviews.length} reviews</span>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-2">
          {bars.map(({ star, count }) => {
            const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-4 text-right text-gray-600 dark:text-gray-400">{star}</span>
                <span className="material-symbols-outlined text-yellow-400" style={{ fontSize: 14, fontVariationSettings: "'FILL' 1" }}>star</span>
                <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-7 text-gray-500 dark:text-gray-400">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        {['all', '5', '4', '3', '2', '1'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              filter === f
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
            }`}
          >
            {f === 'all' ? 'All' : `${f} ★`}
          </button>
        ))}
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="ml-auto text-xs border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#1a1a1a] text-gray-700 dark:text-gray-300 rounded-lg px-2 py-1.5"
        >
          <option value="newest">Newest first</option>
          <option value="highest">Highest rated</option>
          <option value="lowest">Lowest rated</option>
        </select>
      </div>

      {/* Review cards */}
      <div className="space-y-4">
        {filtered.map((r, i) => {
          const isExpanded = expanded[i];
          return (
            <div key={i} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {r.author?.[0] ?? '?'}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{r.author ?? 'Anonymous'}</div>
                    <StarRow rating={r.rating} />
                  </div>
                </div>
                <span className="text-xs text-gray-400 flex-shrink-0">{r.date}</span>
              </div>
              <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {r.originalText && !isExpanded ? r.translatedText ?? r.text : r.text}
              </p>
              {r.originalText && (
                <button
                  onClick={() => setExpanded(e => ({ ...e, [i]: !e[i] }))}
                  className="mt-1 text-xs text-primary hover:underline"
                >
                  {isExpanded ? 'Show translation' : 'Show original'}
                </button>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-6">No reviews match this filter.</p>
        )}
      </div>
    </div>
  );
}
