'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck, LogIn, Sparkles, User, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login, t, language } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (ident: string, pass: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: ident, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Login failed');
      } else {
        login(data.user);
        if (data.user.role === 'ADMIN' || data.user.role === 'MODERATOR') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err) {
      setErrorMsg('Network error logging in');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (email: string, pass = 'password123') => {
    setIdentifier(email);
    setPassword(pass);
    handleLogin(email, pass);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white font-extrabold flex items-center justify-center text-xl mx-auto shadow-md shadow-brand-600/20">
          GG
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          {language === 'am' ? 'ወደ ጉዳይ ጌዳይ ይግቡ' : 'Sign in to Guday Geday'}
        </h1>
        <p className="text-xs text-slate-500">
          Access your errands, messages, and marketplace profile
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Login Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin(identifier, password);
        }}
        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Email or Phone Number
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="client.solomon@gmail.com or +2519..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="text-center text-xs text-slate-500 pt-2">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            Register free
          </Link>
        </p>
      </form>

      {/* Demo Quick-Fill Accounts */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <Sparkles className="w-4 h-4 text-warm-500" />
          <span>Quick Demo Logins (1-Click Test Personas)</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => quickLogin('client.solomon@gmail.com')}
            className="p-2.5 bg-white border border-slate-200 hover:border-brand-500 rounded-xl text-left transition"
          >
            <p className="font-bold text-slate-800">Solomon (Client)</p>
            <p className="text-[10px] text-slate-500">Active tasks & chat</p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin('bale.dawit@gmail.com')}
            className="p-2.5 bg-white border border-slate-200 hover:border-brand-500 rounded-xl text-left transition"
          >
            <p className="font-bold text-slate-800">Dawit (Bale Guday)</p>
            <p className="text-[10px] text-slate-500">Highly-rated provider</p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin('admin@gudaygeday.et', 'admin123')}
            className="p-2.5 bg-purple-50 border border-purple-200 hover:border-purple-400 rounded-xl text-left transition"
          >
            <p className="font-bold text-purple-900">Tadesse (Admin)</p>
            <p className="text-[10px] text-purple-700">Audit & user levels</p>
          </button>

          <button
            type="button"
            onClick={() => quickLogin('moderator@gudaygeday.et', 'admin123')}
            className="p-2.5 bg-blue-50 border border-blue-200 hover:border-blue-400 rounded-xl text-left transition"
          >
            <p className="font-bold text-blue-900">Rahel (Moderator)</p>
            <p className="text-[10px] text-blue-700">Disputes & cases</p>
          </button>
        </div>
      </div>
    </div>
  );
}
