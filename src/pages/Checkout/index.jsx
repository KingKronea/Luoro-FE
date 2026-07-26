import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

const PLANS = {
  basic: { name: 'Basic', price: 49, listings: 5, features: ['5 active listings', 'Standard support', 'Basic analytics'] },
  pro: { name: 'Pro', price: 149, listings: 25, features: ['25 active listings', 'Priority support', 'Advanced analytics', 'Featured placement', 'Lead manager'] },
  enterprise: { name: 'Enterprise', price: 299, listings: 999, features: ['Unlimited listings', 'Dedicated account manager', 'API access', 'Custom branding', 'White-label reports'] },
};

export default function Checkout() {
  const [params] = useSearchParams();
  const planKey = params.get('plan') || 'pro';
  const annual = params.get('annual') === '1';
  const plan = PLANS[planKey] || PLANS.pro;

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', company: '', vat: '', card: '', expiry: '', cvc: '' });
  const [done, setDone] = useState(false);

  const price = annual ? Math.round(plan.price * 10) : plan.price;
  const label = annual ? '/year' : '/month';

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleSubmit = e => { e.preventDefault(); setDone(true); };

  if (done) return (
    <Layout noFooter>
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-emerald-600" style={{ fontSize: 40 }}>check_circle</span>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">Payment Successful!</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Welcome to Luoro {plan.name}. Your account has been upgraded and your listings are now live.</p>
          <Link to="/account" className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-bold text-sm inline-block transition">Go to Dashboard</Link>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout noFooter>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/pricing" className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 mb-8">
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>arrow_back</span> Back to Pricing
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">Complete your order</h1>

            {/* Steps */}
            <div className="flex gap-2 mb-6">
              {['Billing info', 'Payment'].map((s, i) => (
                <div key={s} className={`flex items-center gap-2 text-sm font-medium ${step > i + 1 ? 'text-emerald-600' : step === i + 1 ? 'text-primary' : 'text-gray-400'}`}>
                  <span className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${step > i + 1 ? 'bg-emerald-100 text-emerald-600' : step === i + 1 ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>{i + 1}</span>
                  {s}
                  {i < 1 && <span className="text-gray-300 dark:text-gray-600 mx-1">›</span>}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {step === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Full Name</label>
                      <input name="name" value={form.name} onChange={handleChange} required placeholder="Ion Popescu"
                        className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Email</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="ion@agency.ro"
                        className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Company (optional)</label>
                    <input name="company" value={form.company} onChange={handleChange} placeholder="Imocasa SRL"
                      className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">VAT Number (optional)</label>
                    <input name="vat" value={form.vat} onChange={handleChange} placeholder="RO12345678"
                      className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                  </div>
                  <button type="button" onClick={() => setStep(2)} className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-bold text-sm transition mt-2">Continue to Payment</button>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Card Number</label>
                    <input name="card" value={form.card} onChange={handleChange} required placeholder="4242 4242 4242 4242"
                      className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Expiry</label>
                      <input name="expiry" value={form.expiry} onChange={handleChange} required placeholder="MM/YY"
                        className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">CVC</label>
                      <input name="cvc" value={form.cvc} onChange={handleChange} required placeholder="123"
                        className="w-full h-[42px] border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] rounded-md px-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-gray-500" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 16 }}>lock</span>
                    <p className="text-xs text-gray-500">Secured by Stripe. Your card details are never stored on our servers.</p>
                  </div>
                  <div className="flex gap-3 mt-2">
                    <button type="button" onClick={() => setStep(1)} className="flex-1 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-lg font-bold text-sm transition hover:border-gray-400">Back</button>
                    <button type="submit" className="flex-1 bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-bold text-sm transition">Pay €{price}{label}</button>
                  </div>
                </>
              )}
            </form>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-5 sticky top-20">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Order Summary</h2>
              <div className="mb-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                <p className="font-bold text-gray-900 dark:text-white">{plan.name} Plan</p>
                <p className="text-xs text-gray-500">{annual ? 'Annual billing (2 months free)' : 'Monthly billing'}</p>
              </div>
              <ul className="space-y-2 mb-4">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <span className="material-symbols-outlined text-emerald-600" style={{ fontSize: 16 }}>check</span>{f}
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex justify-between items-center">
                <span className="text-sm text-gray-500">Total</span>
                <span className="text-xl font-extrabold text-primary">€{price}<span className="text-sm font-medium text-gray-400">{label}</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
