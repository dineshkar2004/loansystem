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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2 text-white">
              <ShieldCheck className="w-6 h-6 text-zinc-100" />
              Compliance Audit Center
            </h1>
            <p className="text-zinc-500 text-xs mt-0.5">Immutable tracking logs of loan origination workflows and status changes.</p>
          </div>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-lg text-xs flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Logs (CSV)
          </button>
        </div>

        {error && (
          <div className="text-xs text-red-400 bg-red-950/20 p-4 rounded-lg border border-red-900/50">
            {error}
          </div>
        )}

        <div className="bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-900/40 text-[9px] text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Application ID</th>
                  <th className="p-4">Actor</th>
                  <th className="p-4">From Status</th>
                  <th className="p-4">To Status</th>
                  <th className="p-4">Log Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-xs text-zinc-300">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center">
                      <RefreshCw className="w-5 h-5 animate-spin text-zinc-500 mx-auto" />
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-zinc-550">
                      No compliance logs recorded in database.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-900/20 transition-colors">
                      <td className="p-4 font-mono text-zinc-400">
                        <span className="flex items-center gap-1.5 shrink-0">
                          <Calendar className="w-3.5 h-3.5 text-zinc-700" />
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-zinc-900 text-zinc-400 border border-zinc-850 rounded text-[9px] uppercase font-mono font-medium flex items-center gap-1 w-max">
                          <Terminal className="w-3 h-3 text-zinc-500" />
                          {log.action}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-white">#{log.loanApplicationId}</td>
                      <td className="p-4 font-mono text-zinc-400">{log.actorId}</td>
                      <td className="p-4">
                        {log.fromStatus ? (
                          <span className="py-0.5 px-2 bg-zinc-900 border border-zinc-850 text-zinc-450 rounded text-[9px] uppercase font-mono">
                            {log.fromStatus}
                          </span>
                        ) : (
                          <span className="text-zinc-650 font-mono text-[10px]">INIT</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-zinc-900 border border-zinc-800 text-zinc-200 rounded text-[9px] uppercase font-mono font-semibold">
                          {log.toStatus}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400 max-w-xs truncate" title={log.comment || ''}>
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
