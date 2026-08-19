'use client';

import React, { useState } from 'react';
import { LabWithStatus, createEquipmentReport } from '../lib/api';
import { LabCard } from './LabCard';
import { useAuth } from '../lib/auth-context';
import { AlertCircle, CheckCircle2, RefreshCw, X, Send } from 'lucide-react';

interface StudentViewProps {
  labs: LabWithStatus[];
  onRefresh: () => void;
}

export function StudentView({ labs, onRefresh }: StudentViewProps) {
  const { token } = useAuth();
  const [selectedLabCode, setSelectedLabCode] = useState<string | null>(null);
  const [assetTag, setAssetTag] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenModal = (labCode: string) => {
    setSelectedLabCode(labCode);
    setAssetTag('');
    setDescription('');
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedLabCode || !assetTag || !description) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await createEquipmentReport(token, selectedLabCode, assetTag, description);
      setSuccessMsg(`Fault report submitted successfully for Lab ${selectedLabCode} (${assetTag})!`);
      setTimeout(() => {
        setSelectedLabCode(null);
        onRefresh();
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit report';
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableCount = labs.filter((l) => l.status === 'AVAILABLE').length;

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-[#004B98] text-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Student Availability Dashboard</h2>
          <p className="text-xs text-blue-100 mt-1 max-w-xl">
            Live status of open computer laboratories at TUT South Campus. Labs are marked available when an on-duty tutor has signed in and no scheduled class is taking place.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl backdrop-blur border border-white/20">
          <div className="text-right">
            <div className="text-2xl font-black text-emerald-400">{availableCount} / {labs.length}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-blue-100">Labs Available</div>
          </div>
          <button
            onClick={onRefresh}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
            title="Refresh availability"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Grid of the 3 specific labs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {labs.map((lab) => (
          <LabCard key={lab.id} lab={lab} onOpenReportModal={handleOpenModal} />
        ))}
      </div>

      {/* Report Broken Equipment Modal */}
      {selectedLabCode && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-[#C41230] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-bold text-base">Report Faulty Equipment</h3>
              </div>
              <button
                onClick={() => setSelectedLabCode(null)}
                className="p-1 hover:bg-white/20 rounded-md transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="p-6 space-y-4">
              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-xs text-gray-700">
                <span className="font-bold text-gray-900">Target Lab:</span> Lab {selectedLabCode} (South Campus)
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {successMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Asset Tag / PC Number <span className="text-[#C41230]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. PC-110-12 or MAC-G10-04"
                  value={assetTag}
                  onChange={(e) => setAssetTag(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C41230]/20 focus:border-[#C41230]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Problem Description <span className="text-[#C41230]">*</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe the issue (e.g. Monitor display flickering, missing keyboard keys, or software crash)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C41230]/20 focus:border-[#C41230]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedLabCode(null)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#C41230] hover:bg-[#a30e27] rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
