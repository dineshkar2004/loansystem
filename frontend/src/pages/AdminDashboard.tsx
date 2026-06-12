import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { InactivityTimer } from '../components/InactivityTimer';
import { Users, FileText, Landmark, BarChart3, RefreshCw, Calendar, Terminal } from 'lucide-react';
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

interface StatsData {
  totalUsers: number;
  totalApplications: number;
  totalLoanAmount: number;
  averageLoanAmount: number;
  statusCounts: Record<string, number>;
  roleCounts: Record<string, number>;
  recentActivities: AuditLog[];
}

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/api/admin/stats');
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <RefreshCw className="w-6 h-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2 text-white">
              <BarChart3 className="w-6 h-6 text-zinc-100" />
              Administrative Overview
            </h1>
            <p className="text-zinc-500 text-xs mt-0.5">High-level statistics, user distributions, and live system activities feed.</p>
          </div>
          <button
            onClick={fetchStats}
            disabled={loading}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 rounded-lg text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="text-xs text-red-400 bg-red-950/20 p-4 rounded-lg border border-red-900/50">
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Metric Blocks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 flex items-center gap-4">
                <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">Total Registered Users</span>
                  <span className="text-lg font-bold text-white font-mono">{data.totalUsers}</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 flex items-center gap-4">
                <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">Total Loan Applications</span>
                  <span className="text-lg font-bold text-white font-mono">{data.totalApplications}</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 flex items-center gap-4">
                <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">Total Loan Volume</span>
                  <span className="text-lg font-bold text-white font-mono">INR {data.totalLoanAmount.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 flex items-center gap-4">
                <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-medium">Avg Loan Request</span>
                  <span className="text-lg font-bold text-white font-mono">INR {Math.round(data.averageLoanAmount).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Distribution Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Application Statuses */}
              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 space-y-4">
                <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Application Status Ratios</h3>
                <div className="space-y-3 pt-2">
                  {Object.entries(data.statusCounts).map(([status, count]) => {
                    const percentage = data.totalApplications === 0 ? 0 : (count / data.totalApplications) * 100;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-zinc-400">{status.replace('_', ' ')}</span>
                          <span className="text-zinc-200">{count} ({Math.round(percentage)}%)</span>
                        </div>
                        <div className="w-full bg-zinc-900 rounded-full h-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-550 ${
                              status === 'APPROVED' ? 'bg-emerald-450' :
                              status === 'REJECTED' ? 'bg-red-450' :
                              status === 'UNDER_REVIEW' || status === 'SUBMITTED' ? 'bg-zinc-300' : 'bg-zinc-600'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* User Roles */}
              <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 space-y-4">
                <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">User Account Role Ratios</h3>
                <div className="space-y-3 pt-2">
                  {Object.entries(data.roleCounts).map(([role, count]) => {
                    const percentage = data.totalUsers === 0 ? 0 : (count / data.totalUsers) * 100;
                    return (
                      <div key={role} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-zinc-400">{role.replace('_', ' ')}</span>
                          <span className="text-zinc-200">{count} ({Math.round(percentage)}%)</span>
                        </div>
                        <div className="w-full bg-zinc-900 rounded-full h-1 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-zinc-300 transition-all duration-550"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Activities Feed */}
            <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Recent User Activities</h3>
                <p className="text-zinc-550 text-[10px] mt-0.5">Live audit log tracking transactions and events across origination pipelines.</p>
              </div>

              <div className="bg-zinc-950 rounded border border-zinc-900 overflow-hidden shadow-none">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/40 text-[9px] text-zinc-500 uppercase tracking-wider border-b border-zinc-900">
                        <th className="p-4">Timestamp</th>
                        <th className="p-4">Actor</th>
                        <th className="p-4">Action</th>
                        <th className="p-4">Application ID</th>
                        <th className="p-4">Log Comment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900 text-xs text-zinc-300">
                      {data.recentActivities.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-12 text-center text-zinc-550">
                            No activities logged yet in the system.
                          </td>
                        </tr>
                      ) : (
                        data.recentActivities.map((log) => (
                          <tr key={log.id} className="hover:bg-zinc-900/20 transition-colors">
                            <td className="p-4 font-mono text-zinc-400">
                              <span className="flex items-center gap-1.5 shrink-0">
                                <Calendar className="w-3.5 h-3.5 text-zinc-700" />
                                {new Date(log.timestamp).toLocaleString()}
                              </span>
                            </td>
                            <td className="p-4 font-mono text-zinc-400">{log.actorId}</td>
                            <td className="p-4">
                              <span className="py-0.5 px-2 bg-zinc-900 text-zinc-400 border border-zinc-850 rounded text-[9px] uppercase font-mono font-medium flex items-center gap-1 w-max">
                                <Terminal className="w-3 h-3 text-zinc-500" />
                                {log.action}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-white">#{log.loanApplicationId}</td>
                            <td className="p-4 text-zinc-400 max-w-sm truncate" title={log.comment || ''}>
                              {log.comment || 'N/A'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
