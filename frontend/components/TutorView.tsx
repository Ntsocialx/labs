'use client';

import React, { useState } from 'react';
import { LabWithStatus, startLabSession, endLabSession } from '../lib/api';
import { LabCard } from './LabCard';
import { useAuth } from '../lib/auth-context';
import { UserCheck, CheckCircle2, AlertCircle } from 'lucide-react';

interface TutorViewProps {
  labs: LabWithStatus[];
  onRefresh: () => void;
}

export function TutorView({ labs, onRefresh }: TutorViewProps) {
  const { token, user } = useAuth();
  const [notes, setNotes] = useState<string>('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleStartSession = async (labCode: string) => {
    if (!token) return;
    setMsg(null);
    try {
      await startLabSession(token, labCode, notes || 'Standard Tutor session active.');
      setMsg({ type: 'success', text: `Session started for Lab ${labCode}. Status is now AVAILABLE!` });
      setNotes('');
      onRefresh();
    } catch (err: unknown) {
      const text = err instanceof Error ? err.message : 'Failed to start session';
      setMsg({ type: 'error', text });
    }
  };

  const handleEndSession = async (labCode: string) => {
    if (!token) return;
    setMsg(null);
    try {
      await endLabSession(token, labCode);
      setMsg({ type: 'success', text: `Session ended for Lab ${labCode}. Status is now UNSTAFFED.` });
      onRefresh();
    } catch (err: unknown) {
      const text = err instanceof Error ? err.message : 'Failed to end session';
      setMsg({ type: 'error', text });
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#C41230] to-rose-900 text-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-2 border border-white/20">
            <UserCheck className="w-4 h-4" /> Lab Tutor Session Portal
          </div>
          <h2 className="text-2xl font-black tracking-tight">Tutor Duty Management</h2>
          <p className="text-xs text-rose-100 mt-1 max-w-xl">
            Logged in as <strong className="underline">{user?.firstName} {user?.lastName}</strong> ({user?.staffNumber || 'Lab Tutor'}). Sign in to open a lab session for students or sign out when duty completes.
          </p>
        </div>
      </div>

      {msg && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 border ${
            msg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {msg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          {msg.text}
        </div>
      )}

      {/* Tutor Notes Input Box */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <label className="block text-xs font-bold text-gray-700 mb-1">
          Session Opening Notes / Guidelines (Optional):
        </label>
        <input
          type="text"
          placeholder="e.g. Practical assistance available for COS101 / MUL200 until 17:00."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C41230]/20"
        />
      </div>

      {/* 3 Target Labs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {labs.map((lab) => (
          <LabCard
            key={lab.id}
            lab={lab}
            isTutor={true}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
          />
        ))}
      </div>
    </div>
  );
}
