'use client';

import React from 'react';
import { useAuth } from '../lib/auth-context';
import { UserCheck, Wrench, GraduationCap, Clock } from 'lucide-react';

export function Navbar() {
  const { activeRole, switchRole, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/80">
      {/* Top Banner Bar with TUT Primary Red */}
      <div className="bg-[#C41230] text-white px-4 py-1.5 text-xs font-semibold tracking-wider uppercase flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Tshwane University of Technology · South Campus</span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-gray-100 font-medium">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Operating Hours: 09:00 - 21:00
          </span>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* TUT Logo & Crest Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#004B98] flex items-center justify-center text-white font-black text-xl shadow-md border border-[#003B78]">
            TUT
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#004B98] flex items-center gap-2">
              Open Lab System
              <span className="text-xs bg-[#C41230]/10 text-[#C41230] px-2 py-0.5 rounded-full font-bold uppercase border border-[#C41230]/20">
                South Campus
              </span>
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              Real-time Availability, Tutor Sign-In & Equipment Maintenance
            </p>
          </div>
        </div>

        {/* Demo Persona Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-gray-100 p-1.5 rounded-xl border border-gray-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 px-2 py-1 flex items-center gap-1">
            Demo Persona:
          </span>

          <button
            onClick={() => switchRole('STUDENT')}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeRole === 'STUDENT'
                ? 'bg-[#004B98] text-white shadow-sm'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Student
          </button>

          <button
            onClick={() => switchRole('LAB_TUTOR')}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeRole === 'LAB_TUTOR'
                ? 'bg-[#C41230] text-white shadow-sm'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Lab Tutor
          </button>

          <button
            onClick={() => switchRole('LAB_TECHNICIAN')}
            disabled={isLoading}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeRole === 'LAB_TECHNICIAN'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Technician
          </button>
        </div>
      </div>
    </header>
  );
}
