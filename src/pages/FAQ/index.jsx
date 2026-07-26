import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const CATEGORIES = ['All', 'Account', 'Listings', 'Pricing', 'Search', 'Agencies'];

const FAQS = [
  { cat: 'Account', q: 'How do I create an account?', a: 'Click "Register" in the top-right corner. You can sign up with email or via Google / Facebook. It takes under 2 minutes.' },
  { cat: 'Account', q: 'How do I save properties I like?', a: 'Click the heart icon on any property card or detail page. Saved properties appear in your account dashboard under "Saved".' },
  { cat: 'Account', q: 'Can I get alerts for new listings?', a: "Yes! Save a search and toggle the email alert. We'll notify you when new matching properties are listed." },
  { cat: 'Search', q: 'How do I search for properties?', a: 'Use the search bar on the homepage or the full search page. You can filter by type, price, area, rooms, location, and 30+ advanced criteria.' },
  { cat: 'Search', q: 'What currencies are supported?', a: 'All prices are stored in EUR. You can switch the display currency to RON, USD, or GBP using the currency selector in the navbar.' },
  { cat: 'Search', q: 'Is the mortgage calculator accurate?', a: 'The calculator provides indicative estimates based on current Romanian market rates. Always consult a bank or financial advisor for exact figures.' },
  { cat: 'Search', q: 'How do I contact a seller or agent?', a: 'Open the property detail page and click "Contact Agent" or "Send Message". You need a free account to send messages.' },
  { cat: 'Listings', q: 'How do I list my property on Luoro?', a: 'Create a free account, go to "List Property" and follow the step-by-step wizard. Your listing will be live within minutes after review.' },
  { cat: 'Listings', q: 'Is Luoro free to use for buyers?', a: 'Yes, searching and contacting agents is completely free for buyers and renters.' },
  { cat: 'Listings', q: 'Can I list a commercial property?', a: 'Yes. Luoro supports residential and commercial listings — apartments, houses, offices, retail spaces, land, and more.' },
  { cat: 'Pricing', q: 'How much does it cost to list a property?', a: 'Basic listings are free. Premium placement (boosts) and agency subscriptions are available — see our Pricing page for full details.' },
  { cat: 'Pricing', q: 'What subscription plans are available?', a: 'We offer Free, Plus (€4.99/mo), Pro (€14.99/mo), and Premium (€29.99/mo) plans for individuals, plus dedicated Agency plans with slot-based pricing.' },
  { cat: 'Pricing', q: 'Do you offer refunds?', a: 'Subscription plans can be cancelled anytime. Unused boost credits are non-refundable but do not expire.' },
  { cat: 'Agencies', q: 'How do I register my agency on Luoro?', a: "Choose the 'Agent / Agency' role during sign-up. You'll access the Agency Dashboard to manage listings, leads, and team members." },
  { cat: 'Agencies', q: 'How can my agency get a featured listing?', a: 'Upgrade to the Agency plan or purchase listing boosts. Contact our sales team for promotional placement.' },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);
  const [cat, setCat] = useState('All');
  const [visible, setVisible] = useState(8);

  const filtered = FAQS.filter(f => cat === 'All' || f.cat === cat);
  const shown = filtered.slice(0, visible);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Frequently Asked Questions</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-3">Can't find the answer? <Link to="/contact" className="text-primary hover:underline">Contact us</Link></p>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => { setCat(c); setVisible(8); setOpen(null); }}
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

        <div className="space-y-2">
          {shown.map(({ q, a }, i) => (
            <div key={i} className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="font-semibold text-gray-900 dark:text-white text-sm">{q}</span>
                <span className={`material-symbols-outlined text-primary transition-transform duration-200 shrink-0 ml-3 ${open === i ? 'rotate-180' : ''}`} style={{ fontSize: 20 }}>expand_more</span>
              </button>
              {open === i && (
                <div className="px-5 pb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {visible < filtered.length && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setVisible(v => v + 8)}
              className="text-sm text-primary hover:underline font-medium"
            >
              Show more ({filtered.length - visible} remaining)
            </button>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-12 bg-primary/5 border border-primary/20 dark:bg-[#111] dark:border-[#222] rounded-xl p-6 text-center">
          <h2 className="font-bold text-gray-900 dark:text-white mb-2">Still have questions?</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Our team is happy to help you Monday–Friday, 9:00–18:00.</p>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold text-sm px-5 py-2.5 rounded-lg transition">
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>mail</span>
            Contact support
          </Link>
        </div>
      </div>
    </Layout>
  );
}
