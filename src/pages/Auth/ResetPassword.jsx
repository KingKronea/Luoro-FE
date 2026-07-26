import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Simulate invalid token: pass ?invalid=1 in URL to test
  const tokenValid = searchParams.get('invalid') !== '1';

  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const update = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.password || form.password.length < 8) errs.password = 'Minimum 8 characters';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setDone(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  // Step 3: invalid / expired token
  if (!tokenValid) {
    return (
      <Layout noFooter>
        <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-background-light dark:bg-background-dark">
          <div className="w-full max-w-md">
            <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl p-8 text-center">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-red-500" style={{ fontSize: 32 }}>link_off</span>
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Link expired</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                This password reset link has expired or already been used. Please request a new one.
              </p>
              <div className="flex flex-col gap-2">
                <Link to="/forgot-password">
                  <Button className="w-full justify-center">Request new link</Button>
                </Link>
                <Link to="/login" className="text-sm text-gray-500 hover:text-primary">← Back to sign in</Link>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout noFooter>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-background-light dark:bg-background-dark">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl p-8">
            {done ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-emerald-500" style={{ fontSize: 32 }}>check_circle</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Password updated!</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting you to sign in…</p>
              </div>
            ) : (
              <>
                <div className="text-center mb-8">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Set new password</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Choose a strong password for your account.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="New password"
                    type="password"
                    value={form.password}
                    onChange={update('password')}
                    icon="lock"
                    placeholder="At least 8 characters"
                    error={errors.password}
                    strengthBar
                  />
                  <Input
                    label="Confirm password"
                    type="password"
                    value={form.confirm}
                    onChange={update('confirm')}
                    icon="lock"
                    placeholder="Repeat password"
                    error={errors.confirm}
                  />
                  <Button type="submit" className="w-full justify-center" size="lg" loading={loading}>
                    Update password
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
