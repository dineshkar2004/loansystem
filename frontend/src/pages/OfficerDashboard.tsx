import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { InactivityTimer } from '../components/InactivityTimer';
import { Search, SlidersHorizontal, Check, X, FileQuestion, Eye, ChevronRight, ChevronLeft, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';
import API from '../services/api';

interface SimpleApplication {
  id: number;
  referenceNumber: string;
  loanType: string;
  loanAmount: number;
  tenureMonths: number;
  status: string;
  creditScore: number | null;
  createdAt: string;
}

interface ApplicationDetails {
  id: number;
  referenceNumber: string;
  loanType: string;
  loanAmount: number;
  tenureMonths: number;
  monthlyIncome: number;
  status: string;
  creditScore: number | null;
  decisionDate: string | null;
  reasonCode: string | null;
  recheckGuidance: string | null;
  officerComment: string | null;
  createdAt: string;
  applicantEmail: string;
  fullName: string;
  phone: string;
  panNumber: string;
  dateOfBirth: string;
  documents: Array<{
    id: number;
    documentType: string;
    fileName: string;
    fileType: string;
    fileSize: number;
  }>;
}

export const OfficerDashboard: React.FC = () => {
  const [apps, setApps] = useState<SimpleApplication[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState('UNDER_REVIEW');
  const [loanType, setLoanType] = useState('');
  const [search, setSearch] = useState('');

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkComment, setBulkComment] = useState('');
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  const [activeAppId, setActiveAppId] = useState<number | null>(null);
  const [details, setDetails] = useState<ApplicationDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  
  const [decisionType, setDecisionType] = useState<'APPROVE' | 'REJECT' | 'REQUEST_DOCS' | null>(null);
  const [decisionComment, setDecisionComment] = useState('');
  const [decisionReasonCode, setDecisionReasonCode] = useState('');
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);

  const fetchApplications = async (page = 0) => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/api/officer/applications', {
        params: {
          status,
          loanType,
          search,
          page,
          size: 8,
        },
      });
      setApps(response.data.content);
      setTotalPages(response.data.totalPages);
      setCurrentPage(page);
      setSelectedIds([]);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications(0);
  }, [status, loanType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApplications(0);
  };

  const handleRowSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const currentPageIds = apps.map((app) => app.id);
      setSelectedIds(currentPageIds);
    } else {
      setSelectedIds([]);
    }
  };

  const openDetails = async (id: number) => {
    setActiveAppId(id);
    setDetailsLoading(true);
    setDetails(null);
    setDecisionType(null);
    setDecisionComment('');
    setDecisionReasonCode('');

    try {
      const response = await API.get(`/api/officer/applications/${id}`);
      setDetails(response.data);
    } catch (e) {
      alert('Failed to load application details');
      setActiveAppId(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setActiveAppId(null);
    setDetails(null);
  };

  const handleSingleDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details || !decisionType) return;

    if (!decisionComment.trim()) {
      alert('Comment is mandatory');
      return;
    }
    if (decisionType === 'REJECT' && !decisionReasonCode.trim()) {
      alert('Reason code is mandatory for rejection');
      return;
    }

    setDecisionSubmitting(true);
    try {
      const payload = {
        comment: decisionComment,
        reasonCode: decisionType === 'REJECT' ? decisionReasonCode : undefined,
      };

      let endpoint = `/api/officer/applications/${details.id}/approve`;
      if (decisionType === 'REJECT') endpoint = `/api/officer/applications/${details.id}/reject`;
      if (decisionType === 'REQUEST_DOCS') endpoint = `/api/officer/applications/${details.id}/request-docs`;

      await API.post(endpoint, payload);
      alert('Decision recorded successfully!');
      closeDetails();
      fetchApplications(currentPage);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Action failed');
    } finally {
      setDecisionSubmitting(false);
    }
  };

  const handleBulkApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    if (selectedIds.length > 10) {
      alert('Bulk approval is supported for up to 10 applications at once.');
      return;
    }
    if (!bulkComment.trim()) {
      alert('Comment is mandatory for bulk approval');
      return;
    }

    setBulkSubmitting(true);
    try {
      await API.post('/api/officer/applications/bulk-approve', {
        applicationIds: selectedIds,
        comment: bulkComment,
      });
      alert(`Successfully approved ${selectedIds.length} applications!`);
      setBulkComment('');
      setSelectedIds([]);
      fetchApplications(currentPage);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Bulk approval failed');
    } finally {
      setBulkSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Applications Queue</h1>
            <p className="text-gray-400 text-xs mt-0.5">Filter, inspect profile details, and approve/reject retail loans.</p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference ID or email..."
                className="w-full pl-9 pr-4 py-2 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-semibold transition-colors"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters:
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-slate-900/60 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
            >
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="ADDITIONAL_DOCS_REQUESTED">Docs Requested</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <select
              value={loanType}
              onChange={(e) => setLoanType(e.target.value)}
              className="bg-slate-900/60 border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">All Loan Types</option>
              <option value="PERSONAL">Personal Loan</option>
              <option value="HOME">Home Loan</option>
            </select>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="bg-brand-500/10 border border-brand-500/15 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-400 animate-ping" />
              <span className="text-xs font-semibold text-brand-300">
                Selected {selectedIds.length} application(s) for Bulk Approval {selectedIds.length > 10 && '(Limit 10 max)'}
              </span>
            </div>

            <form onSubmit={handleBulkApprove} className="flex-1 max-w-xl flex gap-2">
              <input
                type="text"
                required
                value={bulkComment}
                onChange={(e) => setBulkComment(e.target.value)}
                placeholder="Enter mandatory comment for bulk approval..."
                className="flex-1 px-4 py-2 bg-slate-955/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                disabled={bulkSubmitting || selectedIds.length > 10}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-gray-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
              >
                {bulkSubmitting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                Approve Selected
              </button>
            </form>
          </div>
        )}

        <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-[10px] text-gray-500 uppercase tracking-wider border-b border-white/5">
                  {status === 'UNDER_REVIEW' && (
                    <th className="p-4 w-12 text-center">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={apps.length > 0 && selectedIds.length === apps.length}
                        className="rounded accent-brand-500"
                      />
                    </th>
                  )}
                  <th className="p-4">Reference</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right">Amount</th>
                  <th className="p-4 text-center">Tenure</th>
                  <th className="p-4 text-center">Credit Score</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-gray-300">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center">
                      <RefreshCw className="w-6 h-6 animate-spin text-brand-400 mx-auto" />
                    </td>
                  </tr>
                ) : apps.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-gray-500">
                      No applications currently in queue matching filters.
                    </td>
                  </tr>
                ) : (
                  apps.map((app) => (
                    <tr key={app.id} className="hover:bg-white/[0.02] transition-colors">
                      {status === 'UNDER_REVIEW' && (
                        <td className="p-4 text-center">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(app.id)}
                            onChange={() => handleRowSelect(app.id)}
                            className="rounded accent-brand-500"
                          />
                        </td>
                      )}
                      <td className="p-4 font-mono font-bold text-white">{app.referenceNumber}</td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-slate-800 rounded text-[10px] uppercase font-semibold">
                          {app.loanType}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono">INR {app.loanAmount.toLocaleString()}</td>
                      <td className="p-4 text-center font-mono">{app.tenureMonths} Mo</td>
                      <td className="p-4 text-center">
                        {app.creditScore !== null ? (
                          <span className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
                            app.creditScore >= 700 ? 'bg-emerald-500/10 text-emerald-400' :
                            app.creditScore < 550 ? 'bg-red-500/10 text-red-400' :
                            'bg-amber-500/10 text-amber-400'
                          }`}>
                            {app.creditScore}
                          </span>
                        ) : (
                          <span className="text-gray-500 font-mono">N/A</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`py-0.5 px-2 rounded-full text-[10px] font-semibold ${
                          app.status === 'APPROVED' ? 'bg-emerald-500/15 text-emerald-400' :
                          app.status === 'REJECTED' ? 'bg-red-500/15 text-red-400' :
                          app.status === 'ADDITIONAL_DOCS_REQUESTED' ? 'bg-amber-500/15 text-amber-400' :
                          'bg-brand-500/15 text-brand-300'
                        }`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => openDetails(app.id)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-white/5 inline-flex items-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-slate-950/20 p-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Page {currentPage + 1} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 0}
                  onClick={() => fetchApplications(currentPage - 1)}
                  className="p-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-50 text-gray-400 rounded-lg border border-white/5 transition-opacity"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages - 1}
                  onClick={() => fetchApplications(currentPage + 1)}
                  className="p-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-50 text-gray-400 rounded-lg border border-white/5 transition-opacity"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {activeAppId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-panel w-full max-w-3xl rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-lg font-bold">Inspect Application</h3>
                <p className="text-xs text-gray-400 font-mono mt-0.5">Ref: {details?.referenceNumber}</p>
              </div>
              <button
                onClick={closeDetails}
                className="p-1 bg-slate-800 hover:bg-slate-700 text-gray-400 rounded-lg border border-white/5"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {detailsLoading ? (
                <div className="p-12 text-center">
                  <RefreshCw className="w-6 h-6 animate-spin text-brand-400 mx-auto" />
                </div>
              ) : details ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
                      <h4 className="text-xs font-bold text-brand-300 uppercase tracking-wide border-b border-white/5 pb-1.5">Applicant Profile</h4>
                      <div className="grid grid-cols-2 gap-y-2 text-xs">
                        <span className="text-gray-500 font-medium">Name:</span>
                        <span className="text-white text-right font-semibold">{details.fullName}</span>
                        <span className="text-gray-500 font-medium">Email:</span>
                        <span className="text-white text-right font-mono truncate">{details.applicantEmail}</span>
                        <span className="text-gray-500 font-medium">Phone:</span>
                        <span className="text-white text-right font-mono">{details.phone}</span>
                        <span className="text-gray-500 font-medium">PAN Card:</span>
                        <span className="text-white text-right font-mono font-semibold">{details.panNumber}</span>
                        <span className="text-gray-500 font-medium">Date of Birth:</span>
                        <span className="text-white text-right font-mono">{details.dateOfBirth}</span>
                        <span className="text-gray-500 font-medium">Declared Income:</span>
                        <span className="text-emerald-400 text-right font-mono font-semibold">INR {details.monthlyIncome.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
                      <h4 className="text-xs font-bold text-brand-300 uppercase tracking-wide border-b border-white/5 pb-1.5">Loan Parameters</h4>
                      <div className="grid grid-cols-2 gap-y-2 text-xs">
                        <span className="text-gray-500 font-medium">Loan Type:</span>
                        <span className="text-white text-right font-semibold">{details.loanType}</span>
                        <span className="text-gray-500 font-medium">Requested Amount:</span>
                        <span className="text-white text-right font-mono font-semibold">INR {details.loanAmount.toLocaleString()}</span>
                        <span className="text-gray-500 font-medium">Requested Tenure:</span>
                        <span className="text-white text-right font-mono">{details.tenureMonths} Months</span>
                        <span className="text-gray-500 font-medium">Credit Score:</span>
                        <span className="text-right">
                          {details.creditScore !== null ? (
                            <span className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
                              details.creditScore >= 700 ? 'bg-emerald-500/10 text-emerald-400' :
                              details.creditScore < 550 ? 'bg-red-500/10 text-red-400' :
                              'bg-amber-500/10 text-amber-400'
                            }`}>
                              {details.creditScore}
                            </span>
                          ) : (
                            <span className="text-gray-500 font-mono">N/A</span>
                          )}
                        </span>
                        <span className="text-gray-500 font-medium">Current Status:</span>
                        <span className="text-right font-bold text-white uppercase">{details.status.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
                    <h4 className="text-xs font-bold text-brand-300 uppercase tracking-wide border-b border-white/5 pb-1.5">Uploaded Documents</h4>
                    <div className="space-y-2">
                      {details.documents.length === 0 ? (
                        <p className="text-xs text-gray-500 italic">No files uploaded.</p>
                      ) : (
                        details.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between p-2.5 bg-slate-900/50 rounded-lg border border-white/5 text-xs">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-brand-400" />
                              <div>
                                <p className="text-white font-medium">{doc.fileName}</p>
                                <p className="text-[10px] text-gray-500">
                                  {doc.documentType.replace('_', ' ')} • {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <a
                              href={`http://localhost:8080/api/documents/${doc.id}/content`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white rounded-lg text-xs font-semibold border border-white/5 transition-colors flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </a>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {details.status === 'UNDER_REVIEW' && (
                    <div className="border-t border-white/5 pt-6 flex flex-wrap gap-3">
                      <button
                        onClick={() => { setDecisionType('APPROVE'); setDecisionComment(''); }}
                        className={`flex-1 min-w-[120px] py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-white/5 ${
                          decisionType === 'APPROVE' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-900 hover:bg-slate-800 text-emerald-400'
                        }`}
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => { setDecisionType('REJECT'); setDecisionComment(''); setDecisionReasonCode(''); }}
                        className={`flex-1 min-w-[120px] py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-white/5 ${
                          decisionType === 'REJECT' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-900 hover:bg-slate-800 text-red-500'
                        }`}
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                      <button
                        onClick={() => { setDecisionType('REQUEST_DOCS'); setDecisionComment(''); }}
                        className={`flex-1 min-w-[120px] py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-white/5 ${
                          decisionType === 'REQUEST_DOCS' ? 'bg-amber-500 text-white shadow-lg' : 'bg-slate-900 hover:bg-slate-800 text-amber-500'
                        }`}
                      >
                        <FileQuestion className="w-4 h-4" /> Request Docs
                      </button>
                    </div>
                  )}

                  {decisionType !== null && (
                    <form onSubmit={handleSingleDecision} className="bg-slate-950/40 border border-white/5 p-4 rounded-xl space-y-4 animate-fadeIn">
                      <h4 className="text-xs font-bold text-brand-300">
                        {decisionType === 'APPROVE' && 'Approve Loan Application'}
                        {decisionType === 'REJECT' && 'Reject Loan Application'}
                        {decisionType === 'REQUEST_DOCS' && 'Request Additional Documentation'}
                      </h4>

                      {decisionType === 'REJECT' && (
                        <div>
                          <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Reason Code</label>
                          <input
                            type="text"
                            required
                            value={decisionReasonCode}
                            onChange={(e) => setDecisionReasonCode(e.target.value)}
                            placeholder="e.g. INSUFFICIENT_INCOME"
                            className="w-full px-3 py-2 bg-slate-900/60 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-brand-500"
                          />
                        </div>
                      )}

                      <div>
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest block mb-1">Mandatory Review Comment</label>
                        <textarea
                          required
                          rows={3}
                          value={decisionComment}
                          onChange={(e) => setDecisionComment(e.target.value)}
                          placeholder="Write feedback/reasons here..."
                          className="w-full px-3 py-2 bg-slate-900/60 border border-white/5 rounded-lg text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDecisionType(null)}
                          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={decisionSubmitting}
                          className={`px-4 py-2 text-white font-bold rounded-lg text-xs transition-colors ${
                            decisionType === 'APPROVE' ? 'bg-emerald-500 hover:bg-emerald-600' :
                            decisionType === 'REJECT' ? 'bg-red-600 hover:bg-red-700' :
                            'bg-amber-500 hover:bg-amber-600'
                          }`}
                        >
                          {decisionSubmitting ? 'Recording...' : 'Record Decision'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : (
                <p className="text-gray-500 italic text-center py-6">Could not load application details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
