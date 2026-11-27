'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PROHIBITED_RULES } from '@/lib/constants';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Lock, 
  CheckCircle2, 
  Scale, 
  HelpCircle,
  FileText
} from 'lucide-react';

export default function SafetyPage() {
  const { language } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Header */}
      <div className="space-y-3 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Trust, Safety & Marketplace Ethics</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Safety Guidelines & Prohibited Tasks Policy
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Guday Geday operates with the highest standards of safety, legal compliance, and mutual respect for all clients and Bale Guday providers in Addis Ababa.
        </p>
      </div>

      {/* Prohibited Tasks Section (Section 9 & 16) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Strictly Prohibited Errands & Tasks
            </h2>
            <p className="text-xs text-slate-500">
              Any attempt to post or execute tasks in these categories leads to immediate account termination and legal reporting.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROHIBITED_RULES.map((rule, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-1.5">
              <h3 className="font-bold text-xs text-rose-900">
                {language === 'am' ? rule.titleAm : rule.title}
              </h3>
              <p className="text-xs text-rose-800 leading-relaxed">
                {language === 'am' ? rule.descriptionAm : rule.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Provider Trust Badges & Levels (Section 9) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <CheckCircle2 className="w-6 h-6 text-brand-600 shrink-0" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Provider Badges & Level System
            </h2>
            <p className="text-xs text-slate-500">
              Clear reputation tiers earned through verified identity, completed tasks, and client ratings.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
            <span className="inline-block bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded text-[10px]">
              New Bale Guday
            </span>
            <p className="font-bold text-slate-800 pt-1">Entry Tier</p>
            <p className="text-slate-500">
              Registered users who have completed contact verification (phone/email OTP) and are building their initial task history.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
            <span className="inline-block bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
              ✓ Verified
            </span>
            <p className="font-bold text-slate-800 pt-1">Identity Confirmed</p>
            <p className="text-slate-500">
              Providers whose Kebele/national identity document has been manually reviewed by platform administration.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
            <span className="inline-block bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded text-[10px]">
              Experienced
            </span>
            <p className="font-bold text-slate-800 pt-1">Proven Track Record</p>
            <p className="text-slate-500">
              Providers with over 15 successfully completed errands and sustained positive client reviews.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 space-y-1">
            <span className="inline-block bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
              ★ Highly Rated
            </span>
            <p className="font-bold text-slate-800 pt-1">Top Tier Reputation</p>
            <p className="text-slate-500">
              Exemplary providers maintaining a 4.8+ average rating across 30+ completed tasks with zero unresolved disputes.
            </p>
          </div>
        </div>
      </div>

      {/* Privacy & Legal Proclamation (Section 10 & 19) */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white space-y-4">
        <div className="flex items-center gap-2 text-brand-400">
          <Scale className="w-5 h-5" />
          <h2 className="font-bold text-base text-white">
            Ethiopian Personal Data Protection Compliance
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Compliant with Ethiopian Proclamation No. 1321/2024 (Personal Data Protection Proclamation). Personal ID numbers, residential addresses, and private contact details are never exposed publicly on profiles or task feeds. All administrative actions and dispute resolutions maintain an auditable log.
        </p>
        <p className="text-xs text-slate-400">
          <strong>MVP Payment Transparency:</strong> During the MVP pilot, no transaction commission is charged. Service fees are settled directly between client and provider. Integrated digital payment processing with transparent 12% commission planning will launch in Phase 2.
        </p>
      </div>
    </div>
  );
}
