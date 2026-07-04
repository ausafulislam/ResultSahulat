'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from "sonner";
import Icon from '@/lib/icons';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch('/admin/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    setLoading(false);

    if (res.ok) {
      router.push('/admin/dashboard');
    } else {
      toast.error('Login failed', { description: 'Invalid username or password' });
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-background px-4">
      <div className="w-full max-w-sm">
        <div className="bg-background border-2 border-border rounded-base shadow-shadow p-6 sm:p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-base bg-main border-2 border-border flex items-center justify-center mb-3">
              <Icon name="shieldCheck" className="text-2xl text-main-foreground" />
            </div>
            <h1 className="text-xl font-heading text-foreground">Admin Login</h1>
            <p className="text-xs font-base text-foreground/50 mt-1">Sign in to manage your site</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="username" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-10 px-3 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="text-xs font-heading text-foreground/70 mb-1.5 block uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-3 pr-10 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-foreground/50 hover:text-foreground transition-colors cursor-pointer"
                  tabIndex={-1}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} className="text-sm" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 h-10 text-sm font-heading text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-shadow"
            >
              {loading ? (
                <>
                  <Icon name="loader" className="text-sm animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Icon name="shieldCheck" className="text-sm" />
                  Sign In
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-xs font-base text-foreground/40 text-center mt-4">
          ResultSahulat Admin Panel
        </p>
      </div>
    </div>
  );
}
