import React, { useState } from 'react';
import Layout from '@/components/layout/Layout';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Link } from 'react-router-dom';

const SUBJECTS = [
  'General inquiry',
  'Listing support',
  'Account & billing',
  'Agency partnership',
  'Technical issue',
  'Press & media',
  'Legal & compliance',
  'Other',
];

const CONTACTS = [
  {
    icon: 'location_on',
    label: 'Address',
    lines: ['Str. Proprietarilor 1', 'Sector 1, București'],
  },
  {
    icon: 'email',
    label: 'Email',
    lines: ['info@luoro.ro', 'support@luoro.ro'],
    hrefs: ['mailto:info@luoro.ro', 'mailto:support@luoro.ro'],
  },
  {
    icon: 'phone',
    label: 'Phone',
    lines: ['+40 123 456 789'],
    hrefs: ['tel:+40123456789'],
  },
  {
    icon: 'schedule',
    label: 'Hours',
    lines: ['Mon–Fri: 09:00 – 18:00', 'Saturday: 10:00 – 14:00', 'Sunday: Closed'],
  },
];

export default function Contact() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', subject: '', message: '', privacy: false });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const u = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email) e.email = 'Required';
    if (!form.subject) e.subject = 'Please select a subject';
    if (!form.message.trim()) e.message = 'Required';
    if (!form.privacy) e.privacy = 'You must agree to the privacy policy';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setSent(true);
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Get in Touch</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-3">We'd love to hear from you. Send us a message and we'll respond within 24 hours.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact info cards */}
          <div className="space-y-4">
            {CONTACTS.map(({ icon, label, lines, hrefs }) => (
              <div key={label} className="bg-white dark:bg-[#111] border border-gray-200 dark:border-[#222] rounded-xl p-4 flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 20 }}>{icon}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                  {lines.map((line, i) => (
                    hrefs?.[i]
                      ? <a key={i} href={hrefs[i]} className="block text-sm text-gray-900 dark:text-white hover:text-primary">{line}</a>
                      : <p key={i} className="text-sm text-gray-900 dark:text-white">{line}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            {sent ? (
              <div className="text-center py-16 bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222]">
                <span className="material-symbols-outlined text-primary" style={{ fontSize: 56, fontVariationSettings: "'FILL' 1" }}>mark_email_read</span>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mt-4">Message sent!</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">We'll get back to you within 24 hours.</p>
                <button
                  onClick={() => { setSent(false); setForm({ firstName: '', lastName: '', email: '', subject: '', message: '', privacy: false }); }}
                  className="text-sm text-primary hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name" type="text" value={form.firstName} onChange={u('firstName')} placeholder="Ion" error={errors.firstName} />
                    <Input label="Last Name" type="text" value={form.lastName} onChange={u('lastName')} placeholder="Popescu" error={errors.lastName} />
                  </div>
                  <Input label="Email" type="email" value={form.email} onChange={u('email')} icon="email" placeholder="you@example.com" error={errors.email} />

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">Subject</label>
                    <select
                      value={form.subject}
                      onChange={u('subject')}
                      className={`h-[42px] w-full border bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white rounded-[6px] text-sm px-4 focus:outline-none focus:border-gray-500 dark:focus:border-[#737373] ${errors.subject ? 'border-red-500' : 'border-gray-300 dark:border-[#3a3a3a]'}`}
                    >
                      <option value="">Select a subject…</option>
                      {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.subject && <p className="text-xs text-red-500">{errors.subject}</p>}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">Message</label>
                    <textarea
                      required
                      rows={5}
                      value={form.message}
                      onChange={u('message')}
                      placeholder="Tell us more…"
                      className={`w-full border bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white placeholder-gray-400 rounded-[6px] text-sm px-4 py-3 resize-none focus:outline-none focus:border-gray-500 dark:focus:border-[#737373] ${errors.message ? 'border-red-500' : 'border-gray-300 dark:border-[#3a3a3a]'}`}
                    />
                    {errors.message && <p className="text-xs text-red-500">{errors.message}</p>}
                  </div>

                  <label className={`flex items-start gap-2.5 cursor-pointer text-sm ${errors.privacy ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`}>
                    <input
                      type="checkbox"
                      checked={form.privacy}
                      onChange={e => setForm(p => ({ ...p, privacy: e.target.checked }))}
                      className="mt-0.5 flex-shrink-0"
                      style={{ accentColor: '#2563EB' }}
                    />
                    <span>
                      I agree that my data will be processed in accordance with the{' '}
                      <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
                    </span>
                  </label>
                  {errors.privacy && <p className="text-xs text-red-500 -mt-2">{errors.privacy}</p>}

                  <Button type="submit" className="w-full justify-center" size="lg" icon="send" loading={loading}>
                    Send Message
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
