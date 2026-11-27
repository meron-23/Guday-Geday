'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Shield, CheckCircle, HelpCircle, FileText, Lock } from 'lucide-react';

export default function Footer() {
  const { t, language } = useAuth();

  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-600 text-white font-bold flex items-center justify-center text-sm">
                GG
              </div>
              <span className="font-extrabold text-base text-white">Guday Geday</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs">
              Ethiopia&apos;s trusted digital service marketplace connecting everyday errand needs with capable and verified local providers (Bale Guday).
            </p>
            <div className="flex gap-1 pt-1">
              <span className="w-3 h-1 bg-[#078930] rounded-sm"></span>
              <span className="w-3 h-1 bg-[#FCDD09] rounded-sm"></span>
              <span className="w-3 h-1 bg-[#DA121A] rounded-sm"></span>
            </div>
          </div>

          {/* Col 2: Permitted Categories */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
              {t.categoriesTitle}
            </h4>
            <ul className="space-y-1.5 text-slate-400">
              <li><Link href="/tasks?category=errands-delivery" className="hover:text-white transition">Everyday Errands & Delivery</Link></li>
              <li><Link href="/tasks?category=office-admin" className="hover:text-white transition">Office & Admin Runs</Link></li>
              <li><Link href="/tasks?category=queuing-waiting" className="hover:text-white transition">Line Holding & Queuing</Link></li>
              <li><Link href="/tasks?category=shopping-purchases" className="hover:text-white transition">Market & Mercato Sourcing</Link></li>
              <li><Link href="/tasks?category=tech-device" className="hover:text-white transition">Tech & Device Repair Pickup</Link></li>
            </ul>
          </div>

          {/* Col 3: Trust & Safety */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
              Trust, Rules & Safety
            </h4>
            <ul className="space-y-1.5 text-slate-400">
              <li><Link href="/safety" className="hover:text-white transition">Prohibited Tasks Policy</Link></li>
              <li><Link href="/safety#verification" className="hover:text-white transition">Provider Badges & Levels</Link></li>
              <li><Link href="/safety#disputes" className="hover:text-white transition">Dispute Resolution Procedure</Link></li>
              <li><Link href="/safety#privacy" className="hover:text-white transition">Ethiopian Data Protection (Proc. 1321/2024)</Link></li>
            </ul>
          </div>

          {/* Col 4: MVP Model & Roadmap */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
              Business Model & Phasing
            </h4>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>MVP Model:</strong> Free posting and direct party settlement upon confirmed task completion. No automated commission is charged during pilot.
            </p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              <strong>Phase 2 Roadmap:</strong> Integrated digital payments, provider payout rails, and transparent 12% commission on completed tasks.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© 2026 Guday Geday. All rights reserved. Built for Addis Ababa community.</p>
          <div className="flex items-center gap-4">
            <Link href="/safety" className="hover:text-slate-400">Terms of Service</Link>
            <Link href="/safety" className="hover:text-slate-400">Privacy Notice</Link>
            <Link href="/admin" className="hover:text-slate-400">Staff Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
