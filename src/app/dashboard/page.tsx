'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  Briefcase, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Layers, 
  PlusCircle, 
  Star, 
  AlertCircle,
  ArrowRight,
  TrendingUp,
  DollarSign
} from 'lucide-react';

export default function DashboardPage() {
  const { user, roleMode, switchRoleMode, t } = useAuth();
  const [activeTab, setActiveTab] = useState<'CLIENT' | 'PROVIDER'>('CLIENT');
  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (roleMode) {
      setActiveTab(roleMode);
    }
  }, [roleMode]);

  useEffect(() => {
    if (!user) return;
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [resClient, resProvider] = await Promise.all([
          fetch(`/api/tasks?clientId=${user.id}&status=all`),
          fetch(`/api/tasks?providerId=${user.id}&status=all`),
        ]);
        const dataClient = await resClient.json();
        const dataProvider = await resProvider.json();
        setMyTasks(dataClient.tasks || []);
        setMyJobs(dataProvider.tasks || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Please Sign In to Access Your Dashboard</h2>
        <Link href="/login" className="inline-block px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Sign In
        </Link>
      </div>
    );
  }

  // Summary counts
  const totalPosted = myTasks.length;
  const completedPosted = myTasks.filter((t) => t.status === 'COMPLETED').length;
  const activePosted = myTasks.filter((t) => ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(t.status)).length;

  const totalAssignedJobs = myJobs.filter((j) => j.selectedProviderId === user.id).length;
  const completedJobs = myJobs.filter((j) => j.selectedProviderId === user.id && j.status === 'COMPLETED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Dashboard & Activity
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Welcome back, <span className="font-bold text-slate-800">{user.name}</span>! Track your posted errands and assigned Bale Guday tasks.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('CLIENT')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'CLIENT'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Client Mode ({totalPosted} Posted)
          </button>
          <button
            onClick={() => setActiveTab('PROVIDER')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'PROVIDER'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bale Guday Mode ({myJobs.length} Tasks)
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">
            {activeTab === 'CLIENT' ? 'Active Posted Errands' : 'Assigned Jobs'}
          </p>
          <p className="text-2xl font-black text-brand-600 mt-1">
            {activeTab === 'CLIENT' ? activePosted : totalAssignedJobs}
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Completed Errands</p>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {activeTab === 'CLIENT' ? completedPosted : completedJobs}
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Rating Avg</p>
          <p className="text-2xl font-black text-amber-600 mt-1 flex items-center gap-1">
            ★ {user.profile?.ratingAvg || 5.0}
            <span className="text-xs font-normal text-slate-400">({user.profile?.ratingCount || 0})</span>
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Provider Level</p>
          <p className="text-base font-extrabold text-slate-900 mt-1">
            {user.profile?.providerLevel || 'NEW'}
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold">
            {user.profile?.verificationStatus === 'VERIFIED' ? '✓ ID Verified' : 'Contact Verified'}
          </span>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'CLIENT' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">My Posted Errands</h2>
            <Link
              href="/tasks/create"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 px-3 py-1.5 rounded-xl shadow-sm transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t.postTask}</span>
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading your tasks...</p>
          ) : myTasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <p className="text-xs text-slate-500">You haven&apos;t posted any errands yet.</p>
              <Link
                href="/tasks/create"
                className="inline-block px-4 py-2 bg-brand-600 text-white font-bold text-xs rounded-xl"
              >
                Post Your First Errand
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-brand-500 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 uppercase">
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-bold text-slate-500 uppercase">
                        {task.category}
                      </span>
                    </div>
                    <Link href={`/tasks/${task.id}`}>
                      <h3 className="font-bold text-sm text-slate-900 hover:text-brand-600 transition">
                        {task.title}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Area: {task.area}</span>
                      <span>•</span>
                      <span>{task._count?.applications || 0} applicants</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">
                        ETB {task.budget?.toLocaleString()}
                      </p>
                    </div>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">My Applications & Assigned Work</h2>
            <Link
              href="/tasks"
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Browse Open Errands
            </Link>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading jobs...</p>
          ) : myJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <p className="text-xs text-slate-500">You haven&apos;t applied to any tasks yet.</p>
              <Link
                href="/tasks"
                className="inline-block px-4 py-2 bg-brand-600 text-white font-bold text-xs rounded-xl"
              >
                Browse Open Errands in Addis
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myJobs.map((task) => {
                const isSelected = task.selectedProviderId === user.id;

                return (
                  <div
                    key={task.id}
                    className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-brand-500 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            isSelected
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {isSelected ? '✓ Assigned to You' : 'Application Pending'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                      <Link href={`/tasks/${task.id}`}>
                        <h3 className="font-bold text-sm text-slate-900 hover:text-brand-600 transition">
                          {task.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500">
                        Client: {task.client?.name} • {task.area}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end">
                      <div className="text-right">
                        <p className="text-sm font-black text-slate-900">
                          ETB {task.budget?.toLocaleString()}
                        </p>
                      </div>
                      <Link
                        href={`/tasks/${task.id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition"
                      >
                        {isSelected ? 'Open Task & Chat' : 'View Status'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
