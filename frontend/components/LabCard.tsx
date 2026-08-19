'use client';

import React from 'react';
import { LabWithStatus } from '../lib/api';
import { CheckCircle2, Clock, AlertTriangle, AlertCircle, User, BookOpen, Monitor, ShieldAlert } from 'lucide-react';

interface LabCardProps {
  lab: LabWithStatus;
  onOpenReportModal?: (labCode: string) => void;
  onStartSession?: (labCode: string) => void;
  onEndSession?: (labCode: string) => void;
  isTutor?: boolean;
}

export function LabCard({ lab, onOpenReportModal, onStartSession, onEndSession, isTutor }: LabCardProps) {
  const getStatusBadge = () => {
    switch (lab.status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Available Now
          </span>
        );
      case 'UNSTAFFED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Awaiting Tutor Sign-In
          </span>
        );
      case 'CLASS_IN_SESSION':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-100 text-[#004B98] border border-blue-300">
            <BookOpen className="w-4 h-4 text-[#004B98]" />
            Class In Session
          </span>
        );
      case 'CLOSED_OUTSIDE_HOURS':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-300">
            <Clock className="w-4 h-4 text-gray-500" />
            Closed (09:00 - 21:00)
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
      {/* Lab Header with TUT Primary Blue */}
      <div className="bg-gradient-to-r from-[#004B98] to-[#003B78] p-5 text-white flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/20">
              Lab {lab.code}
            </span>
            <span className="text-xs text-blue-100 font-semibold">{lab.building}</span>
          </div>
          <h3 className="text-lg font-bold mt-2 text-white">{lab.name}</h3>
        </div>
        <div className="flex items-center gap-1.5 text-xs bg-white/10 px-2.5 py-1 rounded-md text-blue-100 border border-white/10 font-medium">
          <Monitor className="w-3.5 h-3.5" />
          <span>{lab.capacity} PCs</span>
        </div>
      </div>

      {/* Lab Status Section */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Current Status:</span>
            {getStatusBadge()}
          </div>

          <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-200 leading-relaxed font-medium">
            {lab.statusReason}
          </p>

          {/* Details Grid */}
          <div className="mt-4 space-y-2.5 text-xs text-gray-700">
            {/* Active Tutor */}
            <div className="flex items-center justify-between p-2 rounded-md bg-gray-50 border border-gray-100">
              <span className="flex items-center gap-1.5 font-semibold text-gray-600">
                <User className="w-4 h-4 text-[#004B98]" /> On-Duty Tutor:
              </span>
              <span className="font-bold text-gray-900">
                {lab.activeSession ? lab.activeSession.tutorName : 'None Signed In'}
              </span>
            </div>

            {/* Current or Upcoming Class */}
            {lab.currentClass && (
              <div className="flex items-center justify-between p-2 rounded-md bg-blue-50/60 border border-blue-100 text-[#004B98]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <BookOpen className="w-4 h-4" /> Active Module:
                </span>
                <span className="font-bold">
                  {lab.currentClass.moduleCode} ({lab.currentClass.startTime} - {lab.currentClass.endTime})
                </span>
              </div>
            )}

            {/* Fault Reports */}
            <div className="flex items-center justify-between p-2 rounded-md bg-gray-50 border border-gray-100">
              <span className="flex items-center gap-1.5 font-semibold text-gray-600">
                <ShieldAlert className="w-4 h-4 text-[#C41230]" /> Equipment Faults:
              </span>
              <span className={`font-bold ${lab.openReportCount > 0 ? 'text-[#C41230]' : 'text-emerald-700'}`}>
                {lab.openReportCount > 0 ? `${lab.openReportCount} Report(s) Open` : 'All PCs Operational'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
          {/* Tutor Controls */}
          {isTutor && (
            <div className="w-full">
              {lab.activeSession ? (
                <button
                  onClick={() => onEndSession?.(lab.code)}
                  className="w-full py-2 px-4 rounded-xl text-xs font-bold text-white bg-gray-800 hover:bg-gray-900 transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <Clock className="w-4 h-4" /> End Lab Session
                </button>
              ) : (
                <button
                  onClick={() => onStartSession?.(lab.code)}
                  className="w-full py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#C41230] hover:bg-[#a30e27] transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Sign In & Open Lab
                </button>
              )}
            </div>
          )}

          {/* Student Report Button */}
          {onOpenReportModal && (
            <button
              onClick={() => onOpenReportModal(lab.code)}
              className="w-full py-2 px-4 rounded-xl text-xs font-bold text-[#C41230] bg-[#C41230]/5 hover:bg-[#C41230]/10 border border-[#C41230]/20 transition-colors flex items-center justify-center gap-2"
            >
              <AlertCircle className="w-4 h-4" /> Report Broken PC / Equipment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
