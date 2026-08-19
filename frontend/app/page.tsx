'use client';

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '../lib/auth-context';
import { Navbar } from '../components/Navbar';
import { StudentView } from '../components/StudentView';
import { TutorView } from '../components/TutorView';
import { TechnicianView } from '../components/TechnicianView';
import { fetchLabs, LabWithStatus } from '../lib/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

function DashboardContent() {
  const { activeRole } = useAuth();
  const [labs, setLabs] = useState<LabWithStatus[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchLabs();
      setLabs(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to TUT Lab API';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto refresh lab status every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F4F4] text-gray-900 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-xs font-semibold text-red-800 flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>{errorMsg}. Make sure the Express backend server is running on port 3001.</span>
            </div>
            <button
              onClick={loadData}
              className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        )}

        {isLoading && labs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3">
            <RefreshCw className="w-8 h-8 animate-spin text-[#004B98]" />
            <p className="text-xs font-bold tracking-wider uppercase text-gray-600">
              Connecting to TUT South Campus Lab Engine...
            </p>
          </div>
        ) : (
          <>
            {activeRole === 'STUDENT' && <StudentView labs={labs} onRefresh={loadData} />}
            {activeRole === 'LAB_TUTOR' && <TutorView labs={labs} onRefresh={loadData} />}
            {activeRole === 'LAB_TECHNICIAN' && <TechnicianView />}
            {activeRole === 'ADMIN' && (
              <div className="space-y-8">
                <TutorView labs={labs} onRefresh={loadData} />
                <TechnicianView />
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer with TUT Official Branding */}
      <footer className="border-t border-gray-200 bg-white py-6 mt-12 text-center text-xs text-gray-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} Tshwane University of Technology · South Campus Open Lab System</p>
          <div className="flex items-center gap-4 text-gray-400 text-[11px]">
            <span>Lab 110-120 (CompSci)</span>
            <span>·</span>
            <span>Lab 10-G10 (Multimedia)</span>
            <span>·</span>
            <span>Lab 10-262 (Systems Eng)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
