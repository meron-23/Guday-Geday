'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { TASK_CATEGORIES, ADDIS_ABABA_AREAS } from '@/lib/constants';
import { 
  User, 
  MapPin, 
  ShieldCheck, 
  Briefcase, 
  Upload, 
  CheckCircle, 
  Save, 
  Layers,
  Star
} from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser, switchRoleMode } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [occupation, setOccupation] = useState(user?.profile?.occupation || '');
  const [area, setArea] = useState(user?.profile?.area || 'Bole');
  const [isClient, setIsClient] = useState(user?.isClient ?? true);
  const [isProvider, setIsProvider] = useState(user?.isProvider ?? false);
  const [verificationDoc, setVerificationDoc] = useState(user?.profile?.verificationDoc || '');

  let selectedCategories: string[] = [];
  try {
    selectedCategories = user?.profile?.categories ? JSON.parse(user.profile.categories) : [];
  } catch (e) {
    selectedCategories = [];
  }
  const [categories, setCategories] = useState<string[]>(selectedCategories);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const toggleCategory = (slug: string) => {
    if (categories.includes(slug)) {
      setCategories(categories.filter((c) => c !== slug));
    } else {
      setCategories([...categories, slug]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          bio,
          occupation,
          area,
          isClient,
          isProvider,
          categories,
          verificationDoc: verificationDoc.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to update profile');
      } else {
        setMsg('Profile updated successfully!');
        await refreshUser();
      }
    } catch (err) {
      setErrorMsg('Network error saving profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Please Sign In</h2>
        <Link href="/login" className="inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Profile Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-brand-100 border-2 border-brand-500 text-brand-800 font-black text-2xl flex items-center justify-center overflow-hidden shrink-0">
          {user.profile?.avatarUrl ? (
            <img src={user.profile.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            user.name.charAt(0)
          )}
        </div>

        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl font-black text-slate-900">{user.name}</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              {user.profile?.providerLevel || 'NEW'}
            </span>
            {user.profile?.verificationStatus === 'VERIFIED' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                ✓ ID Verified
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">{user.email} • {user.phone}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-600 pt-1">
            <span>Area: <strong>{user.profile?.area || 'Addis Ababa'}</strong></span>
            <span>Completed Tasks: <strong>{user.profile?.completedTasksCount || 0}</strong></span>
            <span className="flex items-center gap-1 text-amber-600">
              <Star className="w-3.5 h-3.5 fill-amber-500" />
              <strong>{user.profile?.ratingAvg || 5.0}</strong> ({user.profile?.ratingCount || 0} reviews)
            </span>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold">
          {msg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 pb-2 border-b border-slate-100">
          Edit Profile & Marketplace Preferences
        </h2>

        {/* Dual Roles Toggle (FR-03) */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-600" />
            <h3 className="font-bold text-xs text-slate-800">
              Account Roles (FR-03: Dual Role Support)
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            One account can act as both a client posting errands and a Bale Guday service provider offering skills.
          </p>
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isClient}
                onChange={(e) => setIsClient(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Client Mode (Post errands & hire)</span>
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isProvider}
                onChange={(e) => setIsProvider(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Bale Guday Mode (Apply for errands & earn)</span>
            </label>
          </div>
        </div>

        {/* Name & Occupation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Occupation / Context</label>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="e.g. Courier, Architect, College Graduate, Technician"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Area */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700">Primary Sub-city / Area</label>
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

        {/* Bio */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700">Public Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell clients or other users about your reliability, experience, and availability..."
            className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        {/* Categories of interest */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Service Categories Offered (for Bale Guday providers)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {TASK_CATEGORIES.map((cat) => {
              const checked = categories.includes(cat.slug);
              return (
                <button
                  type="button"
                  key={cat.slug}
                  onClick={() => toggleCategory(cat.slug)}
                  className={`p-3 text-left rounded-xl border text-xs font-medium transition ${
                    checked
                      ? 'bg-brand-50 border-brand-500 text-brand-900 font-bold'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Private Identity Evidence Reference (Section 9) */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-xs text-slate-800">
              Identity Verification Document (Stored Privately)
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Per Section 9 & 10 (Privacy Proclamation No. 1321/2024): Evidence documents are never displayed publicly. Only platform administrators review submitted references to grant the official &quot;Verified&quot; badge.
          </p>
          <input
            type="text"
            value={verificationDoc}
            onChange={(e) => setVerificationDoc(e.target.value)}
            placeholder="e.g. Kebele ID / National ID reference doc URL or file name"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none bg-white"
          />
          <p className="text-[10px] text-slate-400">
            Current Status: <strong>{user.profile?.verificationStatus || 'UNVERIFIED'}</strong>
          </p>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/20 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
