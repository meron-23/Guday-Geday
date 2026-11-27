'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { TASK_CATEGORIES, ADDIS_ABABA_AREAS, PROHIBITED_RULES } from '@/lib/constants';
import { 
  PlusCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Info, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Paperclip,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export default function CreateTaskPage() {
  const router = useRouter();
  const { user, t, language } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(TASK_CATEGORIES[0].slug);
  const [area, setArea] = useState(ADDIS_ABABA_AREAS[0]);
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <Info className="w-6 h-6" />
        </div>
        <h2 className="font-bold text-lg text-slate-900">Sign In Required</h2>
        <p className="text-xs text-slate-500">
          You must be logged in to post an errand request on Guday Geday.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-block bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const isContactVerified = user.phoneVerified || user.emailVerified;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isContactVerified) {
      setError('You must verify your phone or email before posting an errand (FR-02). Use the top banner to verify.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          area,
          budget: parseFloat(budget),
          deadline: deadline || null,
          attachmentUrl: attachmentUrl.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to post task');
      } else {
        router.push(`/tasks/${data.task.id}`);
      }
    } catch (err: any) {
      setError('Network error occurred while publishing errand');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Errand Feed</span>
        </Link>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {language === 'am' ? 'አዲስ ጉዳይ ይለጥፉ' : 'Post a New Errand'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Describe what you need, set your budget in Ethiopian Birr (ETB), and choose your sub-city.
        </p>
      </div>

      {/* Contact verification warning banner if not verified */}
      {!isContactVerified && (
        <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-3 text-xs text-amber-800">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Contact Verification Required (FR-02)</p>
            <p className="mt-0.5">
              Before publishing errands, please verify your phone or email. Click &quot;Verify Contact&quot; in the top navigation bar and enter demo code <strong>123456</strong>.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
          {error}
        </div>
      )}

      {/* Task Creation Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {/* Title */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Errand Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Pick up signed building permits from Kirkos Sub-City Office"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
            required
          />
          <p className="text-[11px] text-slate-400">Keep it clear and specific.</p>
        </div>

        {/* Category & Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Service Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {TASK_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Sub-city / Location in Addis Ababa *
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              {ADDIS_ABABA_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Budget & Deadline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Budget (ETB) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-slate-400">ETB</span>
              <input
                type="number"
                min="50"
                step="50"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="650"
                className="w-full pl-14 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
                required
              />
            </div>
            <p className="text-[11px] text-slate-400">Agreed service fee paid directly upon completion.</p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              Completion Deadline (Optional)
            </label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm bg-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Detailed Instructions *
          </label>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide clear step-by-step instructions: Where to pick up, who to speak to, what document stamp is required, or specific items to buy..."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none leading-relaxed"
            required
          />
        </div>

        {/* Attachment URL (optional) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
            Reference Document / Image Link (Optional)
          </label>
          <div className="flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://example.com/item-photo-or-spec.pdf"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Prohibited Tasks Reminder Box (Section 9) */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-brand-600" />
            <span>Community Rules & Prohibited Tasks:</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            By posting, you confirm this task is strictly lawful: no bribery, no government forgery or seal counterfeiting, no controlled substances, and no physical surveillance.
          </p>
        </div>

        {/* Submit Button */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <Link
            href="/tasks"
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || !isContactVerified}
            className="bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold px-6 py-2.5 rounded-xl shadow-md transition disabled:opacity-50"
          >
            {loading ? 'Publishing...' : 'Publish Errand Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
