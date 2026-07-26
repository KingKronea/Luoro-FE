import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useI18n } from '@/context/I18nContext';

const ROLES = [
  { value: 'buyer', label: 'Buyer / Renter', icon: 'person_search' },
  { value: 'owner', label: 'Property Owner', icon: 'home' },
  { value: 'agent', label: 'Agent / Agency', icon: 'business_center' },
];

export default function Register() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [role, setRole] = useState('buyer');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email) e.email = 'Email is required';
    if (!form.password || form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (!terms) e.terms = 'You must agree to the terms';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    navigate('/account');
  };

  return (
    <Layout noFooter>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-background-light dark:bg-background-dark">
        <div className="w-full max-w-lg">
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl p-8">
            <div className="text-center mb-8">
              <Link to="/" className="font-bold text-2xl text-gray-900 dark:text-white">
                Luoro<span className="text-primary">.ro</span>
              </Link>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white mt-4">
                {t('auth.createAccount', 'Create your account')}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {t('auth.haveAccount', 'Already have an account?')}{' '}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  {t('auth.signIn', 'Sign in')}
                </Link>
              </p>
            </div>

            {/* Role selector */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">I am a…</p>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRole(value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all ${
                      role === value
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-primary/50'
                    }`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 22 }}>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input label="First Name" type="text" value={form.firstName} onChange={update('firstName')} icon="person" placeholder="Ion" error={errors.firstName} autoComplete="given-name" />
                <Input label="Last Name" type="text" value={form.lastName} onChange={update('lastName')} placeholder="Popescu" error={errors.lastName} autoComplete="family-name" />
              </div>
              <Input label="Email" type="email" value={form.email} onChange={update('email')} icon="email" placeholder="you@example.com" error={errors.email} autoComplete="email" />
              <Input label="Phone (optional)" type="tel" value={form.phone} onChange={update('phone')} icon="phone" placeholder="+40 7xx xxx xxx" autoComplete="tel" />
              <Input label="Password" type="password" value={form.password} onChange={update('password')} icon="lock" placeholder="At least 8 characters" error={errors.password} autoComplete="new-password" strengthBar />
              <Input label="Confirm Password" type="password" value={form.confirm} onChange={update('confirm')} icon="lock" placeholder="Repeat password" error={errors.confirm} autoComplete="new-password" />

              <label className={`flex items-start gap-2.5 cursor-pointer text-sm ${errors.terms ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`}>
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={e => setTerms(e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 dark:border-gray-700 flex-shrink-0"
                  style={{ accentColor: '#2563EB' }}
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link> and{' '}
                  <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                </span>
              </label>
              {errors.terms && <p className="text-xs text-red-500 -mt-2">{errors.terms}</p>}

              <Button type="submit" className="w-full justify-center" size="lg" loading={loading}>
                {t('auth.createAccount', 'Create Account')}
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200 dark:border-gray-800" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white dark:bg-surface-dark text-gray-400">Or sign up with</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button onClick={() => window.location.href = `${import.meta.env.VITE_API_URL.replace('/v1', '')}/v1/auth/google`} className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                  <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </button>
                <button onClick={() => window.location.href = `${import.meta.env.VITE_API_URL.replace('/v1', '')}/v1/auth/facebook`} className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                  <span className="material-symbols-outlined text-blue-600" style={{ fontSize: 18 }}>facebook</span>
                  Facebook
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
