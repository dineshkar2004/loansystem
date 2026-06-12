import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { InactivityTimer } from '../components/InactivityTimer';
import { Download, ShieldCheck, RefreshCw, Calendar, Terminal } from 'lucide-react';
import API from '../services/api';

interface AuditLog {
  id: number;
  loanApplicationId: number;
  actorId: string;
  action: string;
  fromStatus: string | null;
  toStatus: string;
  reasonCode: string | null;
  comment: string | null;
  timestamp: string;
}

export const ComplianceDashboard: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/api/compliance/audit-logs');
      setLogs(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleExportCsv = async () => {
    try {
      const response = await API.get('/api/compliance/audit-logs/export', {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'compliance_audit_logs.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to export CSV file.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
              Compliance Audit Center
            </h1>
            <p className="text-gray-400 text-xs mt-0.5">Immutable tracking logs of loan origination workflows and status changes.</p>
          </div>
          <button
            onClick={handleExportCsv}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/25"
          >
            <Download className="w-4 h-4" />
            Export Logs (CSV)
          </button>
        </div>

        {error && (
          <div className="text-xs text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/15">
            {error}
          </div>
        )}

        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-[10px] text-gray-500 uppercase tracking-wider border-b border-white/5">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Application ID</th>
                  <th className="p-4">Actor</th>
                  <th className="p-4">From Status</th>
                  <th className="p-4">To Status</th>
                  <th className="p-4">Log Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-gray-300">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center">
                      <RefreshCw className="w-6 h-6 animate-spin text-brand-400 mx-auto" />
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-gray-500">
                      No compliance logs recorded in database.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 font-mono text-gray-400">
                        <span className="flex items-center gap-1.5 shrink-0">
                          <Calendar className="w-3.5 h-3.5 text-gray-600" />
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-slate-800 text-brand-300 border border-white/5 rounded text-[10px] uppercase font-mono font-semibold flex items-center gap-1 w-max">
                          <Terminal className="w-3 h-3 text-brand-400" />
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-white">#{log.loanApplicationId}</td>
                      <td className="p-4 font-mono text-gray-400">{log.actorId}</td>
                      <td className="p-4">
                        {log.fromStatus ? (
                          <span className="py-0.5 px-2 bg-slate-900 rounded text-[10px] uppercase text-gray-500">
                            {log.fromStatus}
                          </span>
                        ) : (
                          <span className="text-gray-600 font-mono">INIT</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-slate-900 rounded text-[10px] uppercase text-white font-semibold">
                          {log.toStatus}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400 max-w-xs truncate" title={log.comment || ''}>
                        {log.comment || 'N/A'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
