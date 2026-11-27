'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TASK_CATEGORIES, ADDIS_ABABA_AREAS } from '@/lib/constants';
import { 
  Briefcase, 
  MapPin, 
  Search, 
  Filter, 
  Clock, 
  Calendar, 
  ArrowRight,
  PlusCircle,
  Tag
} from 'lucide-react';

function TasksContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialArea = searchParams.get('area') || 'all';
  const initialQ = searchParams.get('q') || '';

  const { t, language } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [area, setArea] = useState(initialArea);
  const [search, setSearch] = useState(initialQ);
  const [status, setStatus] = useState('OPEN');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (area !== 'all') params.set('area', area);
      if (status !== 'all') params.set('status', status);
      if (search) params.set('q', search);

      const res = await fetch(`/api/tasks?${params.toString()}`);
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [category, area, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTasks();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {language === 'am' ? 'ክፍት ጉዳዮች ዝርዝር' : 'Browse Errand Feed'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'am' ? 'በአዲስ አበባ ውስጥ ያሉ ክፍት የጉዳይ ማስፈጸሚያ ስራዎችን አግኝተው ያመልክቱ' : 'Find paid errand tasks across Addis Ababa sub-cities and apply directly'}
          </p>
        </div>

        <Link
          href="/tasks/create"
          className="inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t.postTask}</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          {/* Text Search */}
          <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={language === 'am' ? 'በርዕስ ወይም መግለጫ ፈልግ...' : 'Search by title, keywords...'}
              className="w-full bg-transparent text-xs sm:text-sm focus:outline-none"
            />
          </div>

          {/* Category Dropdown */}
          <div className="w-full md:w-56 flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs sm:text-sm">
            <Tag className="w-4 h-4 text-brand-600 shrink-0" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-transparent focus:outline-none text-xs sm:text-sm"
            >
              <option value="all">{language === 'am' ? 'ሁሉም ዘርፎች' : 'All Categories'}</option>
              {TASK_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {language === 'am' ? c.nameAm : c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Area Dropdown */}
          <div className="w-full md:w-48 flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs sm:text-sm">
            <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full bg-transparent focus:outline-none text-xs sm:text-sm"
            >
              <option value="all">{language === 'am' ? 'ሁሉም አካባቢዎች' : 'All Areas'}</option>
              {ADDIS_ABABA_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition"
          >
            {language === 'am' ? 'ፈልግ' : 'Search'}
          </button>
        </form>

        {/* Status filter chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Status:
          </span>
          {[
            { id: 'OPEN', label: 'Open' },
            { id: 'ASSIGNED', label: 'Assigned' },
            { id: 'IN_PROGRESS', label: 'In Progress' },
            { id: 'COMPLETED', label: 'Completed' },
            { id: 'all', label: 'All Statuses' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setStatus(st.id)}
              className={`px-3 py-1 rounded-full font-medium transition ${
                status === st.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Task Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading open errands...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-800">No errands match your criteria</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Try adjusting your sub-city area, category, or keyword search filter.
            </p>
          </div>
          <button
            onClick={() => {
              setCategory('all');
              setArea('all');
              setStatus('OPEN');
              setSearch('');
            }}
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const isOpen = task.status === 'OPEN';

            return (
              <div
                key={task.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Category & Status Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200">
                      {task.category.replace('-', ' ')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        isOpen
                          ? 'bg-emerald-100 text-emerald-800'
                          : isCompleted
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <Link href={`/tasks/${task.id}`} className="group">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-brand-600 transition line-clamp-2">
                        {task.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  {/* Location & Budget Box */}
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                      <span>{task.area}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-semibold text-slate-400">Budget</p>
                      <p className="text-sm font-extrabold text-slate-900">
                        ETB {task.budget?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Info */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{task._count?.applications || 0} applications</span>
                  </div>

                  <Link
                    href={`/tasks/${task.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-xs text-brand-600 hover:text-brand-700 group"
                  >
                    <span>View Errand</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-xs text-slate-500">
          Loading errands...
        </div>
      }
    >
      <TasksContent />
    </Suspense>
  );
}
