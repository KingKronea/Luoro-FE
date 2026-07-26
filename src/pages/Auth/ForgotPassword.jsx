import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setLoading(false);
    setSentTo(email);
  };

  const handleReset = () => {
    setSentTo('');
    setEmail('');
  };

  return (
    <Layout noFooter>
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-background-light dark:bg-background-dark">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-surface-dark rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl p-8">
            {sentTo ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-primary" style={{ fontSize: 32 }}>mark_email_read</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Check your email</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  We sent a password reset link to{' '}
                  <strong className="text-gray-900 dark:text-white">{sentTo}</strong>.
                  <br />
                  Didn't receive it? Check your spam folder.
                </p>
                <div className="flex flex-col gap-2">
                  <Button onClick={() => handleSubmit({ preventDefault: () => {} })} variant="secondary" className="w-full justify-center">
                    Resend email
                  </Button>
                  <button onClick={handleReset} className="text-sm text-gray-500 hover:text-primary transition">
                    Use a different email
                  </button>
                  <Link to="/login" className="text-sm text-primary hover:underline font-medium">← Back to sign in</Link>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center mb-8">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>lock_reset</span>
                  </div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">Forgot password?</h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Enter your email and we'll send you a reset link.
                  </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} icon="email" placeholder="you@example.com" autoComplete="email" />
                  <Button type="submit" className="w-full justify-center" size="lg" loading={loading}>
                    Send reset link
                  </Button>
                </form>
                <div className="mt-4 text-center">
                  <Link to="/login" className="text-sm text-gray-500 hover:text-primary">← Back to sign in</Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
