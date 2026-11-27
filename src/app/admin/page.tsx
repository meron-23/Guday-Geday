'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Users, 
  FileText, 
  Layers, 
  CheckCircle, 
  XCircle, 
  Lock, 
  Search, 
  Eye,
  MessageSquare
} from 'lucide-react';

export default function AdminPortalPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'disputes' | 'users' | 'audit' | 'categories'>('disputes');

  const [disputes, setDisputes] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [prohibitedRules, setProhibitedRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Dispute resolution modal
  const [selectedDispute, setSelectedDispute] = useState<any>(null);
  const [disputeNotes, setDisputeNotes] = useState('');
  const [disputeOutcome, setDisputeOutcome] = useState('NO_VIOLATION');
  const [disputeStatus, setDisputeStatus] = useState('RESOLVED');
  const [taskStatusFix, setTaskStatusFix] = useState('COMPLETED');
  const [penaltyAction, setPenaltyAction] = useState('NONE');
  const [disputeChat, setDisputeChat] = useState<any[]>([]);

  // User action modal
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('ACTIVE');
  const [newLevel, setNewLevel] = useState('VERIFIED');
  const [newVerification, setNewVerification] = useState('VERIFIED');
  const [actionReason, setActionReason] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  const isStaff = user?.role === 'ADMIN' || user?.role === 'MODERATOR';

  const fetchData = async () => {
    if (!isStaff) return;
    setLoading(true);
    try {
      const [resDisputes, resUsers, resAudit, resCats] = await Promise.all([
        fetch('/api/disputes'),
        fetch('/api/admin/users'),
        fetch('/api/admin/audit-logs'),
        fetch('/api/admin/categories'),
      ]);

      const [dataDisputes, dataUsers, dataAudit, dataCats] = await Promise.all([
        resDisputes.json(),
        resUsers.json(),
        resAudit.json(),
        resCats.json(),
      ]);

      setDisputes(dataDisputes.disputes || []);
      setUsersList(dataUsers.users || []);
      setAuditLogs(dataAudit.auditLogs || []);
      setCategories(dataCats.categories || []);
      setProhibitedRules(dataCats.prohibitedRules || []);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Load chat for dispute investigation
  const openDisputeModal = async (disp: any) => {
    setSelectedDispute(disp);
    setDisputeNotes(disp.resolutionNotes || '');
    setDisputeOutcome(disp.outcome || 'NO_VIOLATION');
    try {
      const res = await fetch(`/api/tasks/${disp.taskId}/messages`);
      const data = await res.json();
      setDisputeChat(data.messages || []);
    } catch (e) {
      setDisputeChat([]);
    }
  };

  const handleResolveDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute) return;
    try {
      const res = await fetch(`/api/disputes/${selectedDispute.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: disputeStatus,
          resolutionNotes: disputeNotes,
          outcome: disputeOutcome,
          taskNewStatus: taskStatusFix,
          penaltyAction,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setActionSuccess('Dispute resolution recorded and logged in audit history.');
        setSelectedDispute(null);
        fetchData();
      } else {
        setActionError(data.error);
      }
    } catch (err) {
      setActionError('Failed to resolve dispute');
    }
  };

  const handleUpdateUser = async (actionType: string) => {
    if (!selectedUser || !actionReason.trim()) {
      setActionError('A reason must be recorded for audit trail (FR-20)');
      return;
    }
    setActionError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: selectedUser.id,
          actionType,
          status: newStatus,
          providerLevel: newLevel,
          verificationStatus: newVerification,
          reason: actionReason,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setActionSuccess(data.message || 'User updated successfully');
        setSelectedUser(null);
        setActionReason('');
        fetchData();
      } else {
        setActionError(data.error);
      }
    } catch (err) {
      setActionError('Failed to execute user modification');
    }
  };

  if (!user || !isStaff) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-4">
        <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Administrator / Moderator Access Required</h2>
        <p className="text-xs text-slate-500">
          This portal allows handling reported disputes, assigning provider levels, and reviewing audit logs. Please sign in with staff credentials.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-block px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition"
          >
            Go to Sign In (Use Demo Staff Login)
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-purple-100 text-purple-800 border border-purple-200">
              {user.role} Portal
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">{user.name}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Platform Administration & Dispute Resolution
          </h1>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setActiveTab('disputes')}
            className={`px-3.5 py-2 rounded-xl transition ${
              activeTab === 'disputes' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Disputes ({disputes.filter((d) => d.status === 'OPEN' || d.status === 'UNDER_REVIEW').length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3.5 py-2 rounded-xl transition ${
              activeTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Users & Badges ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 rounded-xl transition ${
              activeTab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Audit Trail ({auditLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3.5 py-2 rounded-xl transition ${
              activeTab === 'categories' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Categories & Rules
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess('')} className="font-bold">×</button>
        </div>
      )}
      {actionError && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError('')} className="font-bold">×</button>
        </div>
      )}

      {/* TAB 1: DISPUTES & REPORTS */}
      {activeTab === 'disputes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Reported Task Cases (FR-15, FR-16)
            </h2>
            <span className="text-xs text-slate-500">
              Moderator access permitted to review task chat and assign resolution.
            </span>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading disputes...</p>
          ) : disputes.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No active dispute reports on the platform.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {disputes.map((d) => (
                <div
                  key={d.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            d.status === 'OPEN'
                              ? 'bg-rose-100 text-rose-800'
                              : d.status === 'UNDER_REVIEW'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {d.status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          Filed {new Date(d.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 mt-1">
                        Task: {d.task?.title}
                      </h3>
                    </div>

                    <button
                      onClick={() => openDisputeModal(d)}
                      className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review & Resolve Case</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <p className="text-slate-400 font-semibold uppercase text-[10px]">
                        Reporter vs Counterpart
                      </p>
                      <p className="text-slate-700">
                        <strong>Reporter:</strong> {d.reporter?.name} ({d.reporter?.phone})
                      </p>
                      <p className="text-slate-700">
                        <strong>Counterpart:</strong> {d.respondent?.name} ({d.respondent?.phone})
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-slate-400 font-semibold uppercase text-[10px]">
                        Reason & Allegation
                      </p>
                      <p className="font-bold text-slate-900">{d.reason}</p>
                      <p className="text-slate-600 italic">&quot;{d.description}&quot;</p>
                    </div>
                  </div>

                  {d.resolutionNotes && (
                    <div className="p-3 bg-slate-50 rounded-xl text-xs border border-slate-100">
                      <span className="font-bold text-slate-700">Moderator Resolution:</span>{' '}
                      <span className="text-slate-600">{d.resolutionNotes}</span>{' '}
                      <span className="text-slate-400">({d.outcome})</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: USERS, BADGES & SUSPENSIONS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              User Directory & Verification (FR-17, FR-18)
            </h2>
            <span className="text-xs text-slate-500">
              Admin controls: assign provider level badge, verify profile, suspend/block account.
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Contact Verification</th>
                    <th className="p-3.5">Provider Level</th>
                    <th className="p-3.5">ID Verification</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-900">
                        <div>
                          <p className="font-bold">{u.name}</p>
                          <p className="text-[10px] text-slate-400">{u.email} • {u.phone}</p>
                          <span className="text-[9px] bg-slate-100 px-1.5 py-0.2 rounded font-bold text-slate-600">
                            {u.role}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5">
                        {u.phoneVerified || u.emailVerified ? (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold text-[10px] border border-emerald-200">
                            ✓ Verified
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Unverified</span>
                        )}
                      </td>

                      <td className="p-3.5 font-bold">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-800">
                          {u.profile?.providerLevel || 'NEW'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            u.profile?.verificationStatus === 'VERIFIED'
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : u.profile?.verificationStatus === 'PENDING'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {u.profile?.verificationStatus || 'UNVERIFIED'}
                        </span>
                        {u.profile?.verificationDoc && (
                          <p className="text-[9px] text-slate-400 truncate max-w-[120px]">
                            Doc: {u.profile.verificationDoc}
                          </p>
                        )}
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            u.status === 'ACTIVE'
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-rose-700 bg-rose-50'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => {
                            setSelectedUser(u);
                            setNewStatus(u.status);
                            setNewLevel(u.profile?.providerLevel || 'NEW');
                            setNewVerification(u.profile?.verificationStatus || 'UNVERIFIED');
                          }}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] rounded-lg transition"
                        >
                          Manage User
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Admin & Moderator Audit Trail (FR-20)
            </h2>
            <span className="text-xs text-slate-500">
              Immutable log of all administrative actions, level changes, and suspensions.
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Staff Actor</th>
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Target</th>
                    <th className="p-3.5">Reason & Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 whitespace-nowrap text-slate-400 font-mono text-[10px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="p-3.5 font-bold text-slate-900">
                        {log.admin?.name} <span className="text-slate-400 font-normal">({log.admin?.role})</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-mono text-[10px] font-bold bg-slate-100 px-1.5 py-0.5 rounded text-purple-700">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500 text-[10px]">
                        {log.targetType} #{log.targetId.slice(-6)}
                      </td>
                      <td className="p-3.5 text-slate-700">
                        <p className="font-medium">{log.reason || 'No stated reason'}</p>
                        {log.details && (
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate max-w-sm">
                            {log.details}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CATEGORIES & RULES */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              Active Errand Categories & Prohibited Task Rules (FR-19)
            </h2>
            <p className="text-xs text-slate-500">
              Curated categories permitted for the Addis Ababa pilot and regulatory safety boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">{c.name}</h3>
                  <span className="text-xs text-brand-600 font-bold">{c.nameAm}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{c.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Enforced Prohibited Task Directives
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {prohibitedRules.map((r) => (
                <div key={r.id} className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-rose-800">{r.title}</p>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{r.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Dispute Investigation Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                Moderator Investigation: Case #{selectedDispute.id.slice(-6)}
              </h3>
              <button onClick={() => setSelectedDispute(null)} className="text-slate-400">✕</button>
            </div>

            {/* Task & Dispute Details */}
            <div className="bg-slate-50 p-3.5 rounded-xl text-xs space-y-2 border border-slate-200">
              <p><strong>Task:</strong> {selectedDispute.task?.title}</p>
              <p><strong>Allegation:</strong> {selectedDispute.reason}</p>
              <p><strong>Description:</strong> {selectedDispute.description}</p>
            </div>

            {/* Chat History View (Authorized Moderator Access per Section 9) */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                <span>Task Chat Evidence ({disputeChat.length} messages)</span>
              </div>
              <div className="bg-slate-100 p-3 rounded-xl max-h-48 overflow-y-auto space-y-2 text-xs">
                {disputeChat.length === 0 ? (
                  <p className="text-slate-400 text-center py-4">No messages recorded in this task.</p>
                ) : (
                  disputeChat.map((msg) => (
                    <div key={msg.id} className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <p className="text-[10px] font-bold text-slate-500">
                        {msg.sender?.name} • {new Date(msg.createdAt).toLocaleTimeString()}
                      </p>
                      <p className="text-slate-800 mt-0.5">{msg.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Resolution Form */}
            <form onSubmit={handleResolveDispute} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Case Outcome</label>
                  <select
                    value={disputeOutcome}
                    onChange={(e) => setDisputeOutcome(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="NO_VIOLATION">No Violation / Mutual Agreement</option>
                    <option value="WARNING_ISSUED">Warning Issued to Respondent</option>
                    <option value="REFUND_RECOMMENDED">Direct Settle Adjustment Recommended</option>
                    <option value="ACCOUNT_SUSPENDED">Policy Violation / Account Suspended</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Set Task Status</label>
                  <select
                    value={taskStatusFix}
                    onChange={(e) => setTaskStatusFix(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="COMPLETED">Mark Task as Completed</option>
                    <option value="CANCELLED">Cancel Task Without Penalty</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Optional Account Action</label>
                <select
                  value={penaltyAction}
                  onChange={(e) => setPenaltyAction(e.target.value)}
                  className="w-full p-2 text-xs border border-slate-300 rounded-xl bg-white"
                >
                  <option value="NONE">None</option>
                  <option value="WARN_RESPONDENT">Issue Official Policy Warning (Audited)</option>
                  <option value="SUSPEND_RESPONDENT">Suspend Respondent Account (Audited)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Resolution Findings & Notes (Logged to Audit Trail) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={disputeNotes}
                  onChange={(e) => setDisputeNotes(e.target.value)}
                  placeholder="Explain the investigated findings, phone verification checks, or mutual agreement reached..."
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDispute(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                >
                  Record Official Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Management Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">
                Manage User: {selectedUser.name}
              </h3>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Assign Provider Level (FR-17) */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
                <label className="block font-bold text-slate-800">Assign Provider Level (FR-17)</label>
                <div className="flex gap-2">
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value)}
                    className="flex-1 p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="NEW">New</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="EXPERIENCED">Experienced</option>
                    <option value="HIGHLY_RATED">Highly Rated</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleUpdateUser('ASSIGN_PROVIDER_LEVEL')}
                    className="px-3 py-1.5 bg-slate-900 text-white font-bold rounded-lg"
                  >
                    Set Level
                  </button>
                </div>
              </div>

              {/* Set ID Verification Status */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
                <label className="block font-bold text-slate-800">ID Verification Badge</label>
                <div className="flex gap-2">
                  <select
                    value={newVerification}
                    onChange={(e) => setNewVerification(e.target.value)}
                    className="flex-1 p-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="VERIFIED">Approve & Verify</option>
                    <option value="PENDING">Pending Review</option>
                    <option value="REJECTED">Reject Evidence</option>
                    <option value="UNVERIFIED">Unverified</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleUpdateUser('SET_VERIFICATION')}
                    className="px-3 py-1.5 bg-blue-600 text-white font-bold rounded-lg"
                  >
                    Update Badge
                  </button>
                </div>
              </div>

              {/* Account Status (FR-18) */}
              <div className="p-3 bg-rose-50 rounded-xl space-y-2 border border-rose-200">
                <label className="block font-bold text-rose-900">Account Suspension / Status (FR-18)</label>
                <div className="flex gap-2">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="flex-1 p-2 border border-rose-300 rounded-lg bg-white"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended (Temporary)</option>
                    <option value="BLOCKED">Blocked (Permanent)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleUpdateUser('UPDATE_STATUS')}
                    className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-lg"
                  >
                    Apply Status
                  </button>
                </div>
              </div>

              {/* Required Audit Reason */}
              <div className="space-y-1 pt-1">
                <label className="block font-bold text-slate-800">
                  Mandatory Audit Reason (FR-20) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  placeholder="e.g. Promoted to Highly Rated after 40 positive reviews"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
