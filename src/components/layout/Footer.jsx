import React from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '@/context/I18nContext';

export default function Footer() {
  const { lang, setLang, t, langs, langLabels } = useI18n();

  return (
    <footer className="bg-white dark:bg-black border-t border-gray-200 dark:border-gray-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="font-bold text-lg text-gray-900 dark:text-white">Luoro<span className="text-primary">.ro</span></span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              {t('footer.tagline', 'Find your dream property with our extensive listings.')}
            </p>
            <div className="flex gap-3">
              <a href="#" className="text-gray-400 hover:text-primary transition">
                <span className="material-symbols-outlined">public</span>
              </a>
              <a href="mailto:info@luoro.ro" className="text-gray-400 hover:text-primary transition">
                <span className="material-symbols-outlined">email</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">
              {t('footer.quickLinks', 'Quick Links')}
            </h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link className="hover:text-primary" to="/">{t('footer.home', 'Home')}</Link></li>
              <li><Link className="hover:text-primary" to="/search">{t('footer.properties', 'Properties')}</Link></li>
              <li><Link className="hover:text-primary" to="/agencies">{t('footer.agents', 'Agencies')}</Link></li>
              <li><Link className="hover:text-primary" to="/blog">{t('footer.blog', 'Blog')}</Link></li>
              <li><Link className="hover:text-primary" to="/pricing">Pricing</Link></li>
            </ul>
          </div>

          {/* Property Types */}
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">
              {t('footer.propertyTypes', 'Property Types')}
            </h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><Link className="hover:text-primary" to="/search?type=apartment">{t('footer.apartments', 'Apartments')}</Link></li>
              <li><Link className="hover:text-primary" to="/search?type=house">{t('footer.houses', 'Houses')}</Link></li>
              <li><Link className="hover:text-primary" to="/search?type=commercial">{t('footer.commercial', 'Commercial')}</Link></li>
              <li><Link className="hover:text-primary" to="/search?type=land">{t('footer.land', 'Land')}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 text-sm">
              {t('footer.contactUs', 'Contact Us')}
            </h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li>Str. Proprietarilor 1</li>
              <li>București, România</li>
              <li><a href="mailto:info@luoro.ro" className="hover:text-primary">info@luoro.ro</a></li>
              <li><a href="tel:+40123456789" className="hover:text-primary">+40 123 456 789</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-200 dark:border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>{t('footer.copyright', '© 2025 Luoro.ro. All rights reserved.')}</span>
            <Link to="/terms" className="hover:text-primary">{t('footer.terms', 'Terms')}</Link>
            <Link to="/privacy" className="hover:text-primary">{t('footer.privacy', 'Privacy')}</Link>
            <Link to="/gdpr" className="hover:text-primary">GDPR</Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 16 }}>language</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent border border-gray-300 dark:border-gray-700 rounded-lg text-xs text-gray-500 dark:text-gray-400 py-1.5 px-2 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none"
            >
              {langs.map((code) => (
                <option key={code} value={code}>{langLabels[code]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </footer>
  );
}
