'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  MapPin, 
  Clock, 
  Calendar, 
  DollarSign, 
  User as UserIcon, 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare, 
  Send, 
  Star, 
  Check, 
  X, 
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function TaskDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user, t, language } = useAuth();

  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [msgLoading, setMsgLoading] = useState(false);

  // Application state
  const [appMessage, setAppMessage] = useState('');
  const [appAvailability, setAppAvailability] = useState('');
  const [appSubmitting, setAppSubmitting] = useState(false);

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Dispute state
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('Service not completed as agreed');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);

  const [actionNotice, setActionNotice] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const fetchTaskDetails = async () => {
    try {
      const res = await fetch(`/api/tasks/${id}`);
      const data = await res.json();
      if (data.task) {
        setTask(data.task);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!task?.selectedProviderId) return;
    try {
      const res = await fetch(`/api/tasks/${id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  useEffect(() => {
    if (task?.selectedProviderId) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 4000); // Polling for realtime chat
      return () => clearInterval(interval);
    }
  }, [task?.selectedProviderId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs text-slate-500">Loading errand details...</p>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <h2 className="font-bold text-slate-800">Errand Not Found</h2>
        <Link href="/tasks" className="text-xs font-semibold text-brand-600 hover:underline">
          Return to open errands
        </Link>
      </div>
    );
  }

  const isClient = user?.id === task.clientId;
  const isSelectedProvider = user?.id === task.selectedProviderId;
  const isStaff = user?.role === 'ADMIN' || user?.role === 'MODERATOR';
  const hasApplied = task.applications?.some((a: any) => a.providerId === user?.id);
  const myApplication = task.applications?.find((a: any) => a.providerId === user?.id);
  const hasReviewed = task.reviews?.some((r: any) => r.reviewerId === user?.id);

  // Provider Level Badge Helper
  const renderProviderLevel = (level: string) => {
    switch (level) {
      case 'HIGHLY_RATED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            Highly Rated
          </span>
        );
      case 'EXPERIENCED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-300">
            <ShieldCheck className="w-3 h-3 text-blue-600" />
            Experienced
          </span>
        );
      case 'VERIFIED':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Verified
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            New Provider
          </span>
        );
    }
  };

  // Actions
  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppSubmitting(true);
    setActionNotice('');
    try {
      const res = await fetch(`/api/tasks/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: appMessage, availability: appAvailability }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionNotice(data.error || 'Failed to submit application');
      } else {
        setActionNotice('Application sent successfully!');
        setAppMessage('');
        fetchTaskDetails();
      }
    } catch (err) {
      setActionNotice('Error applying');
    } finally {
      setAppSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    try {
      await fetch(`/api/tasks/${id}/apply`, { method: 'DELETE' });
      setActionNotice('Application withdrawn');
      fetchTaskDetails();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectProvider = async (providerId: string) => {
    if (!confirm('Select this Bale Guday provider? This will assign the errand and open private chat.')) return;
    try {
      const res = await fetch(`/api/tasks/${id}/select-provider`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const data = await res.json();
      if (res.ok) {
        setActionNotice('Provider selected! Task is now assigned.');
        fetchTaskDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusAction = async (action: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        setActionNotice(data.message);
        fetchTaskDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    setMsgLoading(true);
    try {
      const res = await fetch(`/api/tasks/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newMsg }),
      });
      if (res.ok) {
        setNewMsg('');
        fetchMessages();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMsgLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      const res = await fetch(`/api/tasks/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Review submitted! Thank you.');
        fetchTaskDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleFileDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    setDisputeSubmitting(true);
    try {
      const res = await fetch('/api/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: id,
          reason: disputeReason,
          description: disputeDesc,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Dispute submitted. A moderator has been assigned to investigate.');
        setShowDisputeModal(false);
        fetchTaskDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDisputeSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Breadcrumb & Status Alert */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Open Errands</span>
        </Link>

        {actionNotice && (
          <div className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium">
            {actionNotice}
          </div>
        )}
      </div>

      {/* Main Grid: Left Column (Details, Chat, Reviews) + Right Column (Actions, Participants, Safety) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Errand Header Card */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200">
                {task.category.replace('-', ' ')}
              </span>

              {/* Status Badge */}
              <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                task.status === 'DISPUTED' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                task.status === 'ASSIGNED' ? 'bg-purple-100 text-purple-800 border border-purple-300' :
                task.status === 'COMPLETION_REQUESTED' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                'bg-slate-100 text-slate-800 border border-slate-300'
              }`}>
                {task.status.replace('_', ' ')}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {task.title}
            </h1>

            {/* Sub-city & Budget Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Sub-City Area</p>
                <p className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-600" />
                  {task.area}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Offered Budget</p>
                <p className="font-extrabold text-brand-700 text-sm mt-0.5">
                  ETB {task.budget?.toLocaleString()}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Deadline</p>
                <p className="font-semibold text-slate-700 mt-0.5">
                  {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'Flexible'}
                </p>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Task Description & Instructions
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {task.description}
              </p>
            </div>

            {/* Optional Attachment */}
            {task.attachmentUrl && (
              <div className="pt-2">
                <a
                  href={task.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-brand-600 hover:underline font-semibold"
                >
                  <span>View Attached Reference Document</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Section 8: Task Lifecycle Bar */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Errand Lifecycle Progress
            </h3>

            <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
              <div className={`p-2 rounded-xl border ${task.status !== 'DRAFT' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                1. Open Feed
              </div>
              <div className={`p-2 rounded-xl border ${task.status === 'ASSIGNED' || task.status === 'IN_PROGRESS' || task.status === 'COMPLETION_REQUESTED' || task.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                2. Assigned
              </div>
              <div className={`p-2 rounded-xl border ${task.status === 'IN_PROGRESS' || task.status === 'COMPLETION_REQUESTED' || task.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                3. In Progress
              </div>
              <div className={`p-2 rounded-xl border ${task.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                4. Completed
              </div>
            </div>
          </div>

          {/* Private Task Chat (FR-12) - Appears once a provider is selected */}
          {task.selectedProviderId && (isClient || isSelectedProvider || isStaff) && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[480px]">
              {/* Chat Header */}
              <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-brand-400" />
                  <div>
                    <h3 className="text-xs font-bold">Private Task Coordination Chat</h3>
                    <p className="text-[10px] text-slate-400">
                      Private conversation between {task.client?.name} & {task.selectedProvider?.name}
                    </p>
                  </div>
                </div>
                {isStaff && (
                  <span className="text-[10px] bg-purple-900/80 text-purple-200 px-2 py-0.5 rounded border border-purple-700">
                    Staff Review Access
                  </span>
                )}
              </div>

              {/* Chat Message Scroll */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
                {messages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No messages yet. Say hello and coordinate errand details!
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderId === user?.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                          <span className="font-semibold text-slate-600">{m.sender?.name}</span>
                          <span>•</span>
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div
                          className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isMe
                              ? 'bg-brand-600 text-white rounded-tr-none'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                          }`}
                        >
                          {m.content}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input */}
              {(isClient || isSelectedProvider) && (
                <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                  <input
                    type="text"
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    placeholder="Type private message or coordinate errand..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={msgLoading || !newMsg.trim()}
                    className="p-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl disabled:opacity-50 transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Reviews Section (FR-14: Two-way reviews after completion) */}
          {task.status === 'COMPLETED' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                Two-Way Reviews & Ratings (FR-14)
              </h3>

              {/* List existing reviews */}
              <div className="space-y-3">
                {task.reviews?.length === 0 ? (
                  <p className="text-xs text-slate-500">No reviews submitted yet.</p>
                ) : (
                  task.reviews?.map((r: any) => (
                    <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">{r.reviewer?.name}</span>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">{r.comment}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Review Form if user has not yet submitted their one review */}
              {(isClient || isSelectedProvider) && !hasReviewed && (
                <form onSubmit={handleReviewSubmit} className="pt-3 border-t border-slate-100 space-y-3">
                  <p className="text-xs font-semibold text-slate-800">
                    Leave your review for {isClient ? task.selectedProvider?.name : task.client?.name}
                  </p>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1 hover:scale-110 transition"
                        >
                          <Star
                            className={`w-5 h-5 ${star <= reviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe how the errand was handled, communication, and punctuality..."
                    className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    required
                  />

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold disabled:opacity-50"
                  >
                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Actions, Participants, Applicants */}
        <div className="space-y-6">
          {/* Action Box based on Role & State */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Errand Actions
            </h3>

            {/* Provider Application Form (FR-09) */}
            {!isClient && task.status === 'OPEN' && (
              <div className="space-y-3">
                {hasApplied ? (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2 text-xs">
                    <p className="font-bold text-emerald-800">Application Submitted</p>
                    <p className="text-emerald-700">Your proposal is pending client review.</p>
                    <button
                      onClick={handleWithdraw}
                      className="text-rose-600 font-semibold hover:underline"
                    >
                      Withdraw application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="space-y-3">
                    <p className="text-xs text-slate-600">
                      Apply as a Bale Guday service provider for this task:
                    </p>
                    <textarea
                      rows={3}
                      value={appMessage}
                      onChange={(e) => setAppMessage(e.target.value)}
                      placeholder="Why you are well suited (e.g. location proximity, experience)..."
                      className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                      required
                    />
                    <input
                      type="text"
                      value={appAvailability}
                      onChange={(e) => setAppAvailability(e.target.value)}
                      placeholder="Availability (e.g. Today 2:00 PM)"
                      className="w-full p-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={appSubmitting}
                      className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50"
                    >
                      {appSubmitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Assigned Provider Actions */}
            {isSelectedProvider && (
              <div className="space-y-2">
                {task.status === 'ASSIGNED' && (
                  <button
                    onClick={() => handleStatusAction('START_PROGRESS')}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    Start Working on Errand
                  </button>
                )}
                {task.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleStatusAction('REQUEST_COMPLETION')}
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    Request Completion from Client
                  </button>
                )}
                {task.status === 'COMPLETION_REQUESTED' && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                    Completion requested. Waiting for client confirmation.
                  </div>
                )}
              </div>
            )}

            {/* Client Confirmation Action (FR-13) */}
            {isClient && (
              <div className="space-y-2">
                {task.status === 'COMPLETION_REQUESTED' && (
                  <button
                    onClick={() => handleStatusAction('CONFIRM_COMPLETION')}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Task Completion</span>
                  </button>
                )}

                {task.status === 'OPEN' && (
                  <button
                    onClick={() => handleStatusAction('CANCEL')}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
                  >
                    Cancel Errand
                  </button>
                )}
              </div>
            )}

            {/* Report Dispute Button (FR-15) */}
            {(isClient || isSelectedProvider) && task.status !== 'COMPLETED' && task.status !== 'DISPUTED' && (
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={() => setShowDisputeModal(true)}
                  className="w-full py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Report Problem / File Dispute</span>
                </button>
              </div>
            )}
          </div>

          {/* Client Info Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Information
            </h3>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-700 overflow-hidden">
                {task.client?.profile?.avatarUrl ? (
                  <img src={task.client.profile.avatarUrl} alt={task.client.name} className="w-full h-full object-cover" />
                ) : (
                  task.client?.name?.charAt(0)
                )}
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">{task.client?.name}</p>
                <p className="text-[11px] text-slate-500">{task.client?.profile?.area || 'Addis Ababa'}</p>
                {task.client?.phoneVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Phone Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Assigned Provider Card if assigned */}
          {task.selectedProvider && (
            <div className="bg-white p-5 rounded-2xl border border-brand-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-brand-900 uppercase tracking-wider">
                Assigned Bale Guday
              </h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700 overflow-hidden">
                  {task.selectedProvider?.profile?.avatarUrl ? (
                    <img src={task.selectedProvider.profile.avatarUrl} alt={task.selectedProvider.name} className="w-full h-full object-cover" />
                  ) : (
                    task.selectedProvider?.name?.charAt(0)
                  )}
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-xs text-slate-900">{task.selectedProvider?.name}</p>
                  <div>
                    {renderProviderLevel(task.selectedProvider?.profile?.providerLevel || 'NEW')}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <span>{task.selectedProvider?.profile?.completedTasksCount || 0} completed</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                      {task.selectedProvider?.profile?.ratingAvg || '5.0'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Client View: List of Applications (FR-10) */}
          {isClient && task.status === 'OPEN' && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Applicants ({task.applications?.length || 0})
                </h3>
              </div>

              {task.applications?.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Waiting for Bale Guday providers to apply...
                </p>
              ) : (
                <div className="space-y-3">
                  {task.applications?.map((app: any) => (
                    <div
                      key={app.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-xs text-slate-900">{app.provider?.name}</p>
                          <div className="mt-0.5">
                            {renderProviderLevel(app.provider?.profile?.providerLevel || 'NEW')}
                          </div>
                        </div>
                        <button
                          onClick={() => handleSelectProvider(app.providerId)}
                          className="px-3 py-1 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
                        >
                          Select
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-white p-2 rounded-lg border border-slate-100">
                        &quot;{app.message}&quot;
                      </p>

                      {app.availability && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>Availability: {app.availability}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dispute Modal (FR-15) */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <h3 className="font-bold text-slate-900 text-sm">Report Errand Issue / File Dispute</h3>
              </div>
              <button onClick={() => setShowDisputeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFileDispute} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason for Dispute
                </label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                >
                  <option value="Service not completed as agreed">Service not completed as agreed</option>
                  <option value="Provider delayed / unreachable">Provider delayed / unreachable</option>
                  <option value="Payment disagreement on direct settlement">Payment disagreement on direct settlement</option>
                  <option value="Damaged or missing errand item">Damaged or missing errand item</option>
                  <option value="Prohibited or unlawful conduct">Prohibited or unlawful conduct</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Explanation
                </label>
                <textarea
                  rows={4}
                  value={disputeDesc}
                  onChange={(e) => setDisputeDesc(e.target.value)}
                  placeholder="Explain what happened. Platform moderators will review task chat history and records..."
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDisputeModal(false)}
                  className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={disputeSubmitting}
                  className="flex-1 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-xl disabled:opacity-50"
                >
                  {disputeSubmitting ? 'Filing...' : 'Submit to Moderator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
