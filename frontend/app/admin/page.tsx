'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Icon from '@/lib/icons';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const res = await fetch('/admin/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok) {
      router.push('/admin/dashboard');
    } else {
      setError('Invalid credentials');
    }
  }

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <div className="bg-background border-2 border-border rounded-base shadow-shadow p-6 sm:p-8">
        <h1 className="text-xl font-heading text-foreground mb-6 text-center">Admin Login</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="username" className="text-sm font-base text-foreground/70 mb-1 block">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-base text-foreground/70 mb-1 block">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm font-base text-foreground bg-secondary-background border-2 border-border rounded-base outline-none focus:border-main transition-colors"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 font-base flex items-center gap-1.5">
              <Icon name="xCircle" className="text-sm" />
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-base text-main-foreground bg-main border-2 border-border rounded-base shadow-shadow cursor-pointer transition-all hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none"
          >
            <Icon name="shieldCheck" className="text-sm" />
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
