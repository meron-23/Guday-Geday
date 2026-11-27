'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  Briefcase, 
  PlusCircle, 
  User as UserIcon, 
  ShieldCheck, 
  ShieldAlert, 
  LogOut, 
  Globe, 
  Layers, 
  Menu, 
  X,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-react';

export default function Navbar() {
  const { user, t, language, toggleLanguage, roleMode, switchRoleMode, logout, refreshUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyLoading(true);
    setVerifyMsg('');
    try {
      const res = await fetch('/api/auth/verify-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp: otpInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyMsg(data.error || 'Failed to verify');
      } else {
        setVerifyMsg('Success! Your contact has been verified.');
        await refreshUser();
        setTimeout(() => setShowVerifyModal(false), 1200);
      }
    } catch (err) {
      setVerifyMsg('Network error verifying code');
    } finally {
      setVerifyLoading(false);
    }
  };

  const isContactVerified = user?.phoneVerified || user?.emailVerified;
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MODERATOR';

  return (
    <>
      {/* Top Notice Banner: Section 5 MVP Direct Settlement Rule */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 text-center border-b border-slate-800">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>{language === 'am' ? 'አዲስ አበባ የጉዳይ ማስፈጸሚያ መድረክ (MVP)' : 'Addis Ababa Service Marketplace MVP'}</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400 hidden sm:inline">{t.disclaimer}</span>
        </span>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 flex items-center justify-center text-white font-bold shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                <span className="text-lg">GG</span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-xl tracking-tight text-slate-900">
                    Guday <span className="text-brand-600">Geday</span>
                  </span>
                  <div className="flex gap-0.5 ml-1">
                    <span className="w-1.5 h-3 bg-[#078930] rounded-sm"></span>
                    <span className="w-1.5 h-3 bg-[#FCDD09] rounded-sm"></span>
                    <span className="w-1.5 h-3 bg-[#DA121A] rounded-sm"></span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider -mt-1">
                  {language === 'am' ? 'ባለጉዳይ መድረክ' : 'Errand & Task Network'}
                </span>
              </div>
            </Link>

            {/* Role Switcher Pill (FR-03: Dual Client / Provider role) */}
            {user && (
              <button
                onClick={switchRoleMode}
                className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors ml-2"
                title="Switch between posting errands or finding paid work"
              >
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                <span>{roleMode === 'CLIENT' ? 'Client Mode' : 'Bale Guday Mode'}</span>
                <span className="text-[10px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-500">
                  Switch
                </span>
              </button>
            )}
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link href="/tasks" className="hover:text-brand-600 transition-colors flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>{t.browseTasks}</span>
            </Link>

            <Link href="/safety" className="hover:text-brand-600 transition-colors flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>{language === 'am' ? 'ደህንነትና ህጎች' : 'Trust & Safety'}</span>
            </Link>

            {user && (
              <Link href="/dashboard" className="hover:text-brand-600 transition-colors">
                {t.dashboard}
              </Link>
            )}

            {isStaff && (
              <Link 
                href="/admin" 
                className="flex items-center gap-1 text-purple-700 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-lg text-xs font-semibold border border-purple-200 transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Admin Portal</span>
              </Link>
            )}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
              title="Change Language / ቋንቋ ቀይር"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{language === 'en' ? 'አማርኛ' : 'English'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                {/* Unverified contact badge / modal button */}
                {!isContactVerified ? (
                  <button
                    onClick={() => setShowVerifyModal(true)}
                    className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-amber-300 transition animate-pulse"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Verify Contact</span>
                  </button>
                ) : (
                  <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Verified
                  </span>
                )}

                {/* Primary Action Button */}
                {roleMode === 'CLIENT' ? (
                  <Link
                    href="/tasks/create"
                    className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-sm transition-all shadow-brand-600/20 hover:shadow-md"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.postTask}</span>
                  </Link>
                ) : (
                  <Link
                    href="/tasks"
                    className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-sm transition-all shadow-brand-600/20"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span className="hidden sm:inline">{t.browseTasks}</span>
                  </Link>
                )}

                {/* Profile Link */}
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
                  title="Profile & Settings"
                >
                  <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs text-slate-700 overflow-hidden border border-slate-300">
                    {user.profile?.avatarUrl ? (
                      <img src={user.profile.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition"
                  title={t.logout}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-xs font-semibold text-slate-700 hover:text-brand-600 px-3 py-2 rounded-lg hover:bg-slate-50 transition"
                >
                  {t.login}
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition"
                >
                  {t.register}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            {user && (
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <button
                  onClick={switchRoleMode}
                  className="text-xs font-semibold px-2 py-1 bg-brand-50 text-brand-700 rounded-md border border-brand-200"
                >
                  {roleMode === 'CLIENT' ? 'Client' : 'Bale Guday'} (Switch)
                </button>
              </div>
            )}

            <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <Link
                href="/tasks"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-brand-600"
              >
                {t.browseTasks}
              </Link>
              <Link
                href="/tasks/create"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-brand-600"
              >
                {t.postTask}
              </Link>
              <Link
                href="/safety"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-brand-600"
              >
                Trust & Safety Rules
              </Link>
              {user && (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 hover:text-brand-600"
                  >
                    {t.dashboard}
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 hover:text-brand-600"
                  >
                    {t.profile}
                  </Link>
                </>
              )}
              {isStaff && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-purple-700 font-bold"
                >
                  Admin / Moderator Portal
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Contact Verification Modal (FR-02) */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-brand-600" />
                <h3 className="font-bold text-slate-900">Verify Contact Information</h3>
              </div>
              <button
                onClick={() => setShowVerifyModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Per requirement <strong>FR-02</strong>, all users must verify phone or email before posting errands or applying for jobs to guarantee community trust.
              </p>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800">
                <p className="font-semibold">Simulated Verification:</p>
                <p className="mt-0.5">
                  Enter demo code <strong>123456</strong> or your registration code to instantly activate verified status.
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    6-Digit Verification Code (OTP)
                  </label>
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="e.g. 123456"
                    maxLength={6}
                    className="w-full px-3 py-2 text-center text-lg tracking-widest font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    required
                  />
                </div>

                {verifyMsg && (
                  <p className={`text-xs font-medium text-center ${verifyMsg.includes('Success') ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {verifyMsg}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowVerifyModal(false)}
                    className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={verifyLoading}
                    className="flex-1 py-2 text-xs font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl disabled:opacity-50"
                  >
                    {verifyLoading ? 'Verifying...' : 'Verify Now'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
