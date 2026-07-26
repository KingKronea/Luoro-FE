import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const ARTICLES = {
  1: {
    title: 'Romanian Real Estate Market Outlook 2025',
    category: 'Piața imobiliară',
    date: '15 January 2025',
    readTime: '5 min',
    author: { name: 'Andrei Marinescu', role: 'Market Analyst' },
    img: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=80',
    tags: ['Market analysis', 'Prices 2025', 'Bucharest', 'Cluj', 'Investment'],
    related: [2, 4, 5],
  },
};

const RELATED_POSTS = {
  2: { title: 'How to Choose the Right Neighbourhood in Bucharest', category: 'Ghiduri', img: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80' },
  4: { title: 'Top 5 Up-and-Coming Neighbourhoods to Watch in Cluj-Napoca', category: 'Investiții', img: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&q=80' },
  5: { title: 'Renting vs. Buying in 2025: What Makes Sense for You?', category: 'Investiții', img: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&q=80' },
};

export default function BlogArticle() {
  const { id } = useParams();
  const article = ARTICLES[id] ?? ARTICLES[1];
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <Link to="/blog" className="hover:text-primary">Blog</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white line-clamp-1">{article.title}</span>
        </nav>

        {/* Category + header */}
        <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded uppercase mb-3 inline-block">
          {article.category}
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">{article.title}</h1>
        <p className="text-base text-gray-500 dark:text-gray-400 mb-5">
          A comprehensive look at price trends, supply dynamics, and market forecasts for Romanian real estate in 2025.
        </p>

        {/* Author + meta */}
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-[#1a1a1a]">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-base">
            {article.author.name[0]}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{article.author.name}</p>
            <p className="text-xs text-gray-400">{article.author.role}</p>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>calendar_today</span>
              {article.date}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>schedule</span>
              {article.readTime} read
            </span>
          </div>
        </div>

        {/* Hero image */}
        <img src={article.img} alt={article.title} className="w-full h-64 sm:h-80 object-cover mb-8" />

        {/* Body */}
        <div className="space-y-5 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          <p>The Romanian real estate market continues to show resilience in 2025, with transaction volumes stabilizing after the rate-driven correction of 2023–2024. Demand remains robust in urban centers, particularly from first-time buyers benefiting from government subsidy programs.</p>

          <p>Bucharest remains the dominant market, accounting for approximately 35% of all national transactions. However, secondary cities including Cluj-Napoca, Timișoara, and Brașov are seeing the strongest price appreciation — driven by tech sector growth, migration from rural areas, and constrained new supply.</p>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-3">Key Market Metrics</h2>
          <div className="bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-5 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-extrabold text-primary">+4.2%</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Avg price growth YoY</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-primary">€1,650</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Median price/m² (Bucharest)</div>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-primary">52</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Avg days on market</div>
            </div>
          </div>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-3">Energy Efficiency Premium</h2>
          <p>Energy-efficient properties (A and B class) are commanding a 10–15% premium over comparable properties with lower energy ratings, driven by rising utility costs and new EU requirements for energy performance disclosure.</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Class A and A+ buildings see fastest turnover — average 28 days on market.</li>
            <li>Buyers actively filtering by energy class for the first time, driven by winter 2024 heating costs.</li>
            <li>Developers are responding: 60% of new launches in 2025 target A-class certification.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-8 mb-3">Forecast: Second Half of 2025</h2>
          <div className="bg-blue-50 dark:bg-[#111] border-l-4 border-primary p-4 rounded-r-xl">
            <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Our 3-scenario forecast for H2 2025:</p>
            <ul className="text-sm space-y-1.5 text-gray-600 dark:text-gray-400">
              <li><strong className="text-gray-900 dark:text-white">Base case (60%): </strong>3–5% price growth, stable transaction volumes.</li>
              <li><strong className="text-gray-900 dark:text-white">Bull case (25%): </strong>Rate cuts drive volume surge, prices up 7–9%.</li>
              <li><strong className="text-gray-900 dark:text-white">Bear case (15%): </strong>Macro headwinds compress demand, flat to -2% prices.</li>
            </ul>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100 dark:border-[#1a1a1a]">
          {article.tags.map(tag => (
            <span key={tag} className="text-xs px-3 py-1 rounded-full border border-gray-200 dark:border-[#333] text-gray-600 dark:text-gray-400">
              #{tag}
            </span>
          ))}
        </div>

        {/* Share bar */}
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-[#1a1a1a]">
          <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Share</span>
          <button
            onClick={copyLink}
            className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-[#333] hover:border-primary text-gray-600 dark:text-gray-400 hover:text-primary px-3 py-1.5 rounded-lg transition"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{copied ? 'check' : 'link'}</span>
            {copied ? 'Copied!' : 'Copy link'}
          </button>
          <button className="flex items-center gap-1.5 text-xs border border-gray-200 dark:border-[#333] hover:border-primary text-gray-600 dark:text-gray-400 hover:text-primary px-3 py-1.5 rounded-lg transition">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>share</span>
            Share
          </button>
        </div>

        {/* Related articles */}
        {article.related?.length > 0 && (
          <div className="mt-12">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {article.related.map(relId => {
                const rel = RELATED_POSTS[relId];
                if (!rel) return null;
                return (
                  <Link key={relId} to={`/blog/${relId}`} className="group bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl overflow-hidden hover:border-primary/50 transition">
                    <div className="h-28 overflow-hidden">
                      <img src={rel.img} alt={rel.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-3">
                      <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded uppercase">{rel.category}</span>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white mt-1.5 group-hover:text-primary transition line-clamp-2">{rel.title}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
