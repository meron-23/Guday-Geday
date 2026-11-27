'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { TASK_CATEGORIES, ADDIS_ABABA_AREAS, PROHIBITED_RULES } from '@/lib/constants';
import { 
  Briefcase, 
  Search, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  Truck, 
  ShoppingBag, 
  Home, 
  Cpu, 
  Sparkles,
  Users,
  AlertTriangle
} from 'lucide-react';

export default function HomePage() {
  const { t, language } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedArea, setSelectedArea] = useState('all');
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('/api/tasks?status=OPEN')
      .then((res) => res.json())
      .then((data) => {
        if (data.tasks) {
          setTasks(data.tasks.slice(0, 4));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Truck': return <Truck className="w-5 h-5" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'Clock': return <Clock className="w-5 h-5" />;
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5" />;
      case 'Home': return <Home className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      default: return <Briefcase className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-slate-50 border-b border-slate-200/80 pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-brand-200/30 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-warm-100/40 blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Top Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-brand-200 shadow-sm text-xs font-semibold text-brand-800">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
              <span>{language === 'am' ? 'የአዲስ አበባ ይፋዊ የጉዳይ ማስፈጸሚያ' : 'Ethiopia\'s Errand & Service Marketplace'}</span>
              <span className="bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded text-[10px]">Addis Ababa Pilot</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {t.heroSubtitle}
            </p>

            {/* Quick Action Search Bar */}
            <div className="bg-white p-2.5 sm:p-3 rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200/90 flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto">
              <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'am' ? 'ምን ጉዳይ እንዲፈጸም ይፈልጋሉ?' : 'What errand do you need completed?'}
                  className="w-full bg-transparent text-xs sm:text-sm focus:outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="w-full sm:w-44 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
                >
                  <option value="all">{language === 'am' ? 'ሁሉም ክፍለ ከተማ' : 'All Sub-cities'}</option>
                  {ADDIS_ABABA_AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <Link
                href={`/tasks?q=${encodeURIComponent(searchQuery)}&area=${encodeURIComponent(selectedArea)}`}
                className="bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/20 transition-all hover:scale-[1.02]"
              >
                <span>{language === 'am' ? 'ፈልግ' : 'Find Tasks'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/tasks/create"
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
              >
                <span>{t.postTask}</span>
                <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-slate-300">Free</span>
              </Link>
              <Link
                href="/register?role=PROVIDER"
                className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs sm:text-sm border border-slate-300 shadow-sm transition flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-warm-500" />
                <span>{t.becomeProvider}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Row (Section 2: MVP measures) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-center p-3 border-r border-slate-100 last:border-none">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">450+</p>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.completedTasks}</p>
          </div>
          <div className="text-center p-3 border-r border-slate-100 last:border-none">
            <p className="text-2xl sm:text-3xl font-extrabold text-brand-600">120+</p>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.trustedProviders}</p>
          </div>
          <div className="text-center p-3 border-r border-slate-100 last:border-none">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">16</p>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Addis Sub-cities Served</p>
          </div>
          <div className="text-center p-3">
            <div className="flex items-center justify-center gap-1">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">4.9</span>
            </div>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{t.satisfactionRate}</p>
          </div>
        </div>
      </section>

      {/* Categories Grid (Section 12 & 13) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">{t.categoriesTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500">{t.categoriesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TASK_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/tasks?category=${cat.slug}`}
              className="p-5 bg-white rounded-2xl border border-slate-200/90 hover:border-brand-500/80 hover:shadow-lg hover:shadow-brand-500/5 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  {getCategoryIcon(cat.icon)}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 group-hover:text-brand-600 transition-colors">
                    {language === 'am' ? cat.nameAm : cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </div>
              <div className="pt-4 flex items-center text-xs font-semibold text-brand-600 group-hover:translate-x-1 transition-transform">
                <span>{language === 'am' ? 'ጉዳዮችን ይመልከቱ' : 'Browse Open Tasks'}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Open Tasks Feed */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'am' ? 'የቅርብ ጊዜ ክፍት ጉዳዮች' : 'Recent Open Errands'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'am' ? 'አሁን ማመልከት የሚችሉባቸው የተረጋገጡ ስራዎች' : 'Verified tasks ready for Bale Guday applications today'}
            </p>
          </div>
          <Link
            href="/tasks"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>{language === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All Tasks'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200">
                    {task.category.replace('-', ' ')}
                  </span>
                  <span className="font-extrabold text-base text-slate-900">
                    ETB {task.budget?.toLocaleString()}
                  </span>
                </div>

                <Link href={`/tasks/${task.id}`} className="block group">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-brand-600 transition line-clamp-2">
                    {task.title}
                  </h3>
                </Link>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {task.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 font-medium text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {task.area}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {task._count?.applications || 0} applicants
                  </span>
                </div>
                <Link
                  href={`/tasks/${task.id}`}
                  className="text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg transition"
                >
                  {t.applyNow}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works 4-step workflow (Section 6 & 13) */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t.howItWorks}</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {language === 'am' ? 'ከመለጠፍ እስከ ማጠናቀቅ ያለው ቀላል ሂደት' : 'Clear, transparent marketplace flow from request to verified completion'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
                1
              </div>
              <h3 className="font-bold text-sm text-white">{t.step1Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step1Desc}</p>
            </div>

            <div className="p-6 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
                2
              </div>
              <h3 className="font-bold text-sm text-white">{t.step2Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step2Desc}</p>
            </div>

            <div className="p-6 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
                3
              </div>
              <h3 className="font-bold text-sm text-white">{t.step3Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step3Desc}</p>
            </div>

            <div className="p-6 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-brand-500 text-white font-bold flex items-center justify-center text-sm">
                4
              </div>
              <h3 className="font-bold text-sm text-white">{t.step4Title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{t.step4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust, Safety & Prohibited Tasks (Section 9) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 rounded-3xl p-8 sm:p-12 text-white border border-emerald-900/40 relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Trust, Safety & Strict Guidelines</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.safetyTitle}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t.safetyDesc} We enforce strict guidelines compliant with Ethiopian legal frameworks: no bribery, no document falsification, and zero tolerance for harassment.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Contact verification required for all participants</span>
              </div>
              <div className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Private moderator dispute review & audit logging</span>
              </div>
              <div className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Verified, Experienced, & Highly Rated Provider Badges</span>
              </div>
              <div className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Zero platform commission during MVP pilot</span>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/safety"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition"
              >
                <span>Read Full Safety & Prohibited Tasks Policy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
