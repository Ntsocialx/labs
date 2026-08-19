'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { EquipmentReport, fetchEquipmentReports, updateReportStatus } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { Wrench, CheckCircle2, ShieldAlert, Filter } from 'lucide-react';

export function TechnicianView() {
  const { token, user } = useAuth();
  const [reports, setReports] = useState<EquipmentReport[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchEquipmentReports(token, statusFilter);
      setReports(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load reports';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleStatusChange = async (reportId: string, newStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED') => {
    if (!token) return;
    try {
      await updateReportStatus(token, reportId, newStatus);
      loadReports();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const getStatusBadge = (status: EquipmentReport['status']) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-red-100 text-red-800 border border-red-200">
            <ShieldAlert className="w-3.5 h-3.5 text-red-600" /> Open Issue
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
            <Wrench className="w-3.5 h-3.5 text-amber-600" /> Repairing
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Resolved
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-700 to-amber-950 text-white p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-2 border border-white/20">
            <Wrench className="w-4 h-4" /> Lab Maintenance & Repair Hub
          </div>
          <h2 className="text-2xl font-black tracking-tight">Equipment Fault Log</h2>
          <p className="text-xs text-amber-100 mt-1 max-w-xl">
            Logged in as <strong className="underline">{user?.firstName} {user?.lastName}</strong> ({user?.staffNumber || 'Lab Technician'}). Monitor reported hardware defects, update repair status, and maintain high lab uptime across TUT South Campus.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Status Filter:</span>
        </div>
        <div className="flex items-center gap-2">
          {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === st
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Table / List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-gray-500 font-semibold">Loading fault reports...</div>
        ) : errorMsg ? (
          <div className="p-6 text-center text-xs text-red-600 font-semibold">{errorMsg}</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-500 font-semibold">
            No equipment reports found matching status filter &apos;{statusFilter}&apos;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                  <th className="py-3 px-4">Lab</th>
                  <th className="py-3 px-4">Asset Tag</th>
                  <th className="py-3 px-4">Fault Description</th>
                  <th className="py-3 px-4">Reported By</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Update Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-black text-[#004B98]">Lab {r.labCode}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{r.assetTag}</td>
                    <td className="py-3.5 px-4 text-gray-700 max-w-xs">{r.description}</td>
                    <td className="py-3.5 px-4 text-gray-500 font-medium">{r.reporterName}</td>
                    <td className="py-3.5 px-4">{getStatusBadge(r.status)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1 justify-end">
                        {r.status !== 'IN_PROGRESS' && (
                          <button
                            onClick={() => handleStatusChange(r.id, 'IN_PROGRESS')}
                            className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors"
                          >
                            Mark In Progress
                          </button>
                        )}
                        {r.status !== 'RESOLVED' && (
                          <button
                            onClick={() => handleStatusChange(r.id, 'RESOLVED')}
                            className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 hover:bg-emerald-200 transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
