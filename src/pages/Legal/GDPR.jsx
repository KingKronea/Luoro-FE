import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import TocSidebar from '@/components/common/TocSidebar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const RIGHTS = [
  { icon: 'visibility', title: 'Right to Access', article: 'Art. 15 GDPR', desc: 'Request a copy of all personal data we hold about you, including the purposes of processing and recipients.' },
  { icon: 'edit', title: 'Right to Rectification', article: 'Art. 16 GDPR', desc: 'Correct inaccurate or incomplete personal data we hold about you without undue delay.' },
  { icon: 'delete', title: 'Right to Erasure', article: 'Art. 17 GDPR', desc: 'Request deletion of your personal data ("right to be forgotten") when it is no longer necessary for its original purpose.' },
  { icon: 'pause_circle', title: 'Right to Restriction', article: 'Art. 18 GDPR', desc: 'Restrict how we process your data in certain circumstances, e.g. while we verify a rectification request.' },
  { icon: 'move_down', title: 'Right to Portability', article: 'Art. 20 GDPR', desc: 'Receive your personal data in a structured, commonly used, machine-readable format (JSON or CSV).' },
  { icon: 'block', title: 'Right to Object', article: 'Art. 21 GDPR', desc: 'Object to processing of your data for direct marketing or where we rely on legitimate interests as the legal basis.' },
  { icon: 'policy', title: 'Right to Withdraw Consent', article: 'Art. 7(3) GDPR', desc: 'Withdraw consent at any time for processing activities that are based solely on your consent, without affecting prior processing.' },
];

const SECTIONS = [
  { id: 'rights', label: 'Your Rights' },
  { id: 'request-form', label: 'Submit a Request' },
  { id: 'legal-basis', label: 'Legal Basis' },
];

const REQUEST_TYPES = [
  'Access my data',
  'Correct my data',
  'Delete my data',
  'Restrict processing',
  'Export my data',
  'Object to processing',
  'Withdraw consent',
  'Other',
];

export default function GDPR() {
  const [form, setForm] = useState({ name: '', email: '', type: '', details: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.type) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-8">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>chevron_right</span>
          <span className="text-gray-900 dark:text-white">GDPR — Your Data Rights</span>
        </nav>

        <div className="flex gap-12">
          <TocSidebar sections={SECTIONS} />

          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">GDPR — Your Data Rights</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-10">
              Luoro.ro is committed to protecting your privacy under the General Data Protection Regulation (EU 2016/679). Below are your rights and how to exercise them.
            </p>

            <section id="rights" className="mb-10">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-4">Your Rights Under GDPR</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {RIGHTS.map(({ icon, title, article, desc }) => (
                  <div key={title} className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-4 flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 18 }}>{icon}</span>
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white text-sm">{title}</p>
                      <p className="text-xs text-primary/70 font-medium mt-0.5">{article}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="request-form" className="mb-10">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-2">Submit a Data Request</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Use this form to exercise any of your GDPR rights. We will respond within 30 days as required by law.
              </p>

              {submitted ? (
                <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-6 text-center">
                  <span className="material-symbols-outlined text-emerald-500 mb-2" style={{ fontSize: 36, fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-1">Request received</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    We've received your {form.type.toLowerCase()} request for <strong>{form.email}</strong>. Expect a response within 30 days.
                  </p>
                  <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', type: '', details: '' }); }} className="mt-4 text-sm text-primary hover:underline">
                    Submit another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input label="Full Name" type="text" value={form.name} onChange={update('name')} icon="person" placeholder="Ion Popescu" required />
                    <Input label="Email Address" type="email" value={form.email} onChange={update('email')} icon="email" placeholder="you@example.com" required />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">Request Type</label>
                    <select
                      value={form.type}
                      onChange={update('type')}
                      required
                      className="h-[42px] w-full border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white rounded-[6px] text-sm px-4 focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]"
                    >
                      <option value="">Select a request type…</option>
                      {REQUEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">Additional Details</label>
                    <textarea
                      value={form.details}
                      onChange={update('details')}
                      rows={4}
                      placeholder="Provide any additional context that will help us process your request…"
                      className="w-full border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white placeholder-gray-400 rounded-[6px] text-sm px-4 py-3 resize-none focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]"
                    />
                  </div>

                  <Button type="submit" loading={loading} className="w-full justify-center" size="lg">
                    Submit request
                  </Button>
                  <p className="text-xs text-gray-400 text-center">We'll respond to your request within 30 days. You may be asked to verify your identity.</p>
                </form>
              )}
            </section>

            <section id="legal-basis">
              <h2 className="text-base font-bold text-gray-900 dark:text-white mb-3">Legal Basis for Processing</h2>
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <p><strong className="text-gray-900 dark:text-white">Contract (Art. 6(1)(b)):</strong> Processing required to provide our services — account creation, listings, messaging.</p>
                <p><strong className="text-gray-900 dark:text-white">Consent (Art. 6(1)(a)):</strong> Marketing emails and analytics cookies. You can withdraw consent at any time.</p>
                <p><strong className="text-gray-900 dark:text-white">Legitimate Interest (Art. 6(1)(f)):</strong> Fraud prevention, platform security, and service improvement.</p>
                <p><strong className="text-gray-900 dark:text-white">Legal Obligation (Art. 6(1)(c)):</strong> Compliance with Romanian and EU law, including tax and financial record requirements.</p>
              </div>
              <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                You also have the right to lodge a complaint with the Romanian Data Protection Authority (ANSPDCP). See <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link> for full details.
              </p>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
