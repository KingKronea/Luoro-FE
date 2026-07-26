import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const CATEGORIES = ['All', 'Ghiduri', 'Piața imobiliară', 'Investiții', 'Legal & Taxe', 'Design & Renovare'];

const POSTS = [
  { id: 1, title: 'Romanian Real Estate Market Outlook 2025', excerpt: 'An in-depth analysis of price trends, demand hotspots, and what buyers can expect this year.', category: 'Piața imobiliară', date: '2025-01-15', readTime: '5 min', img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=80' },
  { id: 2, title: 'How to Choose the Right Neighbourhood in Bucharest', excerpt: "A neighbourhood-by-neighbourhood guide to the capital's most popular areas for buyers and renters.", category: 'Ghiduri', date: '2025-01-10', readTime: '7 min', img: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80' },
  { id: 3, title: "First-Time Buyer's Complete Guide to Getting a Mortgage in Romania", excerpt: 'Everything you need to know about applying for a home loan, interest rates, and required documents.', category: 'Legal & Taxe', date: '2025-01-05', readTime: '10 min', img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80' },
  { id: 4, title: 'Top 5 Up-and-Coming Neighbourhoods to Watch in Cluj-Napoca', excerpt: 'These areas are seeing strong price appreciation and new development activity.', category: 'Investiții', date: '2024-12-28', readTime: '4 min', img: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=80' },
  { id: 5, title: 'Renting vs. Buying in 2025: What Makes Sense for You?', excerpt: 'We crunch the numbers to help you decide whether to rent or buy in the current market.', category: 'Investiții', date: '2024-12-20', readTime: '6 min', img: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=80' },
  { id: 6, title: 'Understanding Energy Classes in Romanian Properties', excerpt: 'From A+ to G — what energy classes mean and why they matter for your purchase decision.', category: 'Ghiduri', date: '2024-12-15', readTime: '4 min', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80' },
  { id: 7, title: '5 Home Renovation Mistakes to Avoid in 2025', excerpt: 'Common pitfalls that cost homeowners thousands — and how to plan your renovation properly.', category: 'Design & Renovare', date: '2024-12-08', readTime: '5 min', img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&q=80' },
  { id: 8, title: 'Tax Guide for Real Estate Investors in Romania', excerpt: 'Capital gains, rental income tax, VAT on new builds — everything you need to know for 2025.', category: 'Legal & Taxe', date: '2024-12-01', readTime: '8 min', img: 'https://images.unsplash.com/photo-1554224154-26032ffc0d8c?w=600&q=80' },
];

const PAGE_SIZE = 6;

export default function Blog() {
  const [cat, setCat] = useState('All');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = POSTS.filter(p => cat === 'All' || p.category === cat);
  const [featured, ...rest] = filtered;
  const shown = rest.slice(0, visible - 1);
  const hasMore = rest.length > visible - 1;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">Real Estate Blog</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Tips, guides & market insights</p>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => { setCat(c); setVisible(PAGE_SIZE); }}
              className={`text-xs px-4 py-2 rounded-full border transition-colors font-medium ${
                cat === c
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary/50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Featured post — 2-col horizontal */}
        {featured && (
          <Link
            to={`/blog/${featured.id}`}
            className="group flex flex-col sm:flex-row bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-2xl overflow-hidden mb-8 hover:border-primary/50 transition-all"
          >
            <div className="sm:w-2/5 h-52 sm:h-auto overflow-hidden">
              <img src={featured.img} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">{featured.category}</span>
                <span className="text-[10px] text-gray-400">{featured.readTime} read</span>
              </div>
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white group-hover:text-primary transition mb-3">{featured.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3">{featured.excerpt}</p>
              <p className="text-xs text-gray-400 mt-4">{new Date(featured.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
          </Link>
        )}

        {/* Article grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map(({ id, title, excerpt, category, date, readTime, img }) => (
            <Link key={id} to={`/blog/${id}`} className="group bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] overflow-hidden hover:border-primary/50 transition-all">
              <div className="h-44 overflow-hidden">
                <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase">{category}</span>
                  <span className="text-[10px] text-gray-400">{readTime} read</span>
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-primary transition line-clamp-2">{title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{excerpt}</p>
                <p className="text-[11px] text-gray-400 mt-3">{new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
            </Link>
          ))}
        </div>

        {hasMore && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setVisible(v => v + PAGE_SIZE)}
              className="inline-flex items-center gap-2 border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary hover:text-primary font-medium text-sm px-6 py-2.5 rounded-lg transition"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>expand_more</span>
              Load more articles
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
