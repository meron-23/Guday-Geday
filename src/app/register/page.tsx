'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TASK_CATEGORIES, ADDIS_ABABA_AREAS } from '@/lib/constants';
import { ShieldCheck, UserPlus, Sparkles, AlertCircle } from 'lucide-react';

function RegisterContent() {
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') || 'CLIENT';
  const { login, t, language } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleType, setRoleType] = useState<'CLIENT' | 'PROVIDER' | 'BOTH'>(
    defaultRole === 'PROVIDER' ? 'PROVIDER' : 'BOTH'
  );
  const [area, setArea] = useState('Bole');
  const [occupation, setOccupation] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          roleType,
          area,
          occupation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Registration failed');
      } else {
        login(data.user);
        setSimulatedOtp(data.simulatedOtp);
        // After 2.5s redirect to dashboard
        setTimeout(() => {
          router.push('/dashboard');
        }, 3000);
      }
    } catch (err) {
      setErrorMsg('Network error during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          {language === 'am' ? 'በጉዳይ ጌዳይ ይመዝገቡ' : 'Create Your Account'}
        </h1>
        <p className="text-xs text-slate-500">
          One account works for both posting errands and offering services
        </p>
      </div>

      {simulatedOtp && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs space-y-2 text-emerald-900">
          <p className="font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Registration Successful! Simulated OTP Generated:
          </p>
          <p className="text-lg font-mono font-bold tracking-widest text-emerald-700 bg-white p-2 rounded-xl text-center border border-emerald-200">
            {simulatedOtp}
          </p>
          <p className="text-[11px] text-emerald-800">
            Redirecting to dashboard... You can verify your phone contact instantly using this code!
          </p>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ato / Woizero..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Phone Number (for SMS OTP) <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+2519..."
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Email Address <span className="text-rose-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Password <span className="text-rose-500">*</span>
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
        </div>

        {/* Role Preference (FR-03: Dual role allowed) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            How do you plan to use Guday Geday?
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'CLIENT', label: 'Post Errands' },
              { id: 'PROVIDER', label: 'Offer Services' },
              { id: 'BOTH', label: 'Both' },
            ].map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setRoleType(r.id as any)}
                className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition ${
                  roleType === r.id
                    ? 'bg-brand-50 border-brand-500 text-brand-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-city Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
            >
              {ADDIS_ABABA_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Occupation</label>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g. Courier, Student"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-slate-500 pt-2">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-xs text-slate-500">
          Loading registration...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
