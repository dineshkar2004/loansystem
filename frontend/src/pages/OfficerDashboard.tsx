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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-16 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Applications Queue</h1>
            <p className="text-zinc-500 text-xs mt-0.5">Filter, inspect profile details, and approve or reject retail loans.</p>
          </div>
        </div>

        <div className="bg-zinc-950 p-4 rounded-lg border border-zinc-800 flex flex-col md:flex-row md:items-center gap-4 justify-between shadow-none">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference ID or email..."
                className="w-full pl-9 pr-4 py-2 bg-zinc-900/30 border border-zinc-800 rounded-lg text-xs text-zinc-150 focus:outline-none focus:border-zinc-500 focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters:
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-500 cursor-pointer"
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
              className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-500 cursor-pointer"
            >
              <option value="">All Loan Types</option>
              <option value="PERSONAL">Personal Loan</option>
              <option value="HOME">Home Loan</option>
            </select>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="bg-zinc-900/40 border border-zinc-800 p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-xs font-semibold text-zinc-300">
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
                className="flex-1 px-4 py-2 bg-zinc-900/30 border border-zinc-850 rounded-lg text-xs text-white placeholder:text-zinc-650 focus:outline-none focus:border-zinc-500 focus:ring-0"
              />
              <button
                type="submit"
                disabled={bulkSubmitting || selectedIds.length > 10}
                className="px-4 py-2 bg-white hover:bg-zinc-200 disabled:bg-zinc-900 disabled:text-zinc-600 text-zinc-950 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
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

        <div className="bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-900/40 text-[9px] text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
                  {status === 'UNDER_REVIEW' && (
                    <th className="p-4 w-12 text-center">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={apps.length > 0 && selectedIds.length === apps.length}
                        className="rounded border-zinc-800 bg-zinc-900 accent-white"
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
              <tbody className="divide-y divide-zinc-900 text-xs text-zinc-300">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center">
                      <RefreshCw className="w-5 h-5 animate-spin text-zinc-500 mx-auto" />
                    </td>
                  </tr>
                ) : apps.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-zinc-550">
                      No applications currently in queue matching filters.
                    </td>
                  </tr>
                ) : (
                  apps.map((app) => (
                    <tr key={app.id} className="hover:bg-zinc-900/20 transition-colors">
                      {status === 'UNDER_REVIEW' && (
                        <td className="p-4 text-center">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(app.id)}
                            onChange={() => handleRowSelect(app.id)}
                            className="rounded border-zinc-800 bg-zinc-900 accent-white"
                          />
                        </td>
                      )}
                      <td className="p-4 font-mono font-bold text-white">{app.referenceNumber}</td>
                      <td className="p-4">
                        <span className="py-0.5 px-2 bg-zinc-900 text-zinc-400 border border-zinc-850 rounded text-[9px] uppercase font-mono font-medium">
                          {app.loanType}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono text-zinc-300">INR {app.loanAmount.toLocaleString()}</td>
                      <td className="p-4 text-center font-mono text-zinc-400">{app.tenureMonths} Mo</td>
                      <td className="p-4 text-center">
                        {app.creditScore !== null ? (
                          <span className={`font-semibold font-mono px-2 py-0.5 rounded text-[10px] border ${
                            app.creditScore >= 700 ? 'bg-emerald-950/25 border-emerald-900/30 text-emerald-400' :
                            app.creditScore < 550 ? 'bg-red-950/25 border-red-900/30 text-red-400' :
                            'bg-amber-950/25 border-amber-900/30 text-amber-400'
                          }`}>
                            {app.creditScore}
                          </span>
                        ) : (
                          <span className="text-zinc-500 font-mono">N/A</span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`py-0.5 px-2 rounded border text-[9px] font-mono uppercase ${
                          app.status === 'APPROVED' ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' :
                          app.status === 'REJECTED' ? 'bg-red-950/20 border-red-900/40 text-red-400' :
                          app.status === 'ADDITIONAL_DOCS_REQUESTED' ? 'bg-amber-950/20 border-amber-900/40 text-amber-400' :
                          'bg-zinc-900 border-zinc-800 text-zinc-300'
                        }`}>
                          {app.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => openDetails(app.id)}
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white rounded-lg transition-colors border border-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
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
            <div className="bg-zinc-900/20 p-4 border-t border-zinc-900 flex items-center justify-between">
              <span className="text-xs text-zinc-550 font-mono">
                PAGE {currentPage + 1} OF {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 0}
                  onClick={() => fetchApplications(currentPage - 1)}
                  className="p-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-400 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages - 1}
                  onClick={() => fetchApplications(currentPage + 1)}
                  className="p-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-400 rounded-lg border border-zinc-800 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {activeAppId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto font-sans">
          <div className="bg-zinc-950 w-full max-w-3xl rounded-lg border border-zinc-800 shadow-none flex flex-col max-h-[90vh] animate-fadeIn">
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold text-white">Inspect Application</h3>
                <p className="text-xs text-zinc-550 font-mono mt-0.5">Reference: {details?.referenceNumber}</p>
              </div>
              <button
                onClick={closeDetails}
                className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-lg border border-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {detailsLoading ? (
                <div className="p-12 text-center">
                  <RefreshCw className="w-5 h-5 animate-spin text-zinc-550 mx-auto" />
                </div>
              ) : details ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-950/30 p-4 rounded-lg border border-zinc-850 space-y-3">
                      <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider border-b border-zinc-900 pb-1.5">Applicant Profile</h4>
                      <div className="grid grid-cols-2 gap-y-2 text-xs">
                        <span className="text-zinc-500 font-medium">Name:</span>
                        <span className="text-white text-right font-semibold">{details.fullName}</span>
                        <span className="text-zinc-500 font-medium">Email:</span>
                        <span className="text-white text-right font-mono truncate">{details.applicantEmail}</span>
                        <span className="text-zinc-500 font-medium">Phone:</span>
                        <span className="text-white text-right font-mono">{details.phone}</span>
                        <span className="text-zinc-500 font-medium">PAN Card:</span>
                        <span className="text-white text-right font-mono font-semibold">{details.panNumber}</span>
                        <span className="text-zinc-500 font-medium">Date of Birth:</span>
                        <span className="text-white text-right font-mono">{details.dateOfBirth}</span>
                        <span className="text-zinc-500 font-medium">Monthly Income:</span>
                        <span className="text-emerald-400 text-right font-mono font-semibold">INR {details.monthlyIncome.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="bg-zinc-950/30 p-4 rounded-lg border border-zinc-850 space-y-3">
                      <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider border-b border-zinc-900 pb-1.5">Loan Parameters</h4>
                      <div className="grid grid-cols-2 gap-y-2 text-xs">
                        <span className="text-zinc-500 font-medium">Loan Type:</span>
                        <span className="text-white text-right font-semibold">{details.loanType}</span>
                        <span className="text-zinc-500 font-medium">Amount:</span>
                        <span className="text-white text-right font-mono font-semibold">INR {details.loanAmount.toLocaleString()}</span>
                        <span className="text-zinc-500 font-medium">Tenure:</span>
                        <span className="text-white text-right font-mono">{details.tenureMonths} Months</span>
                        <span className="text-zinc-500 font-medium">Credit Score:</span>
                        <span className="text-right">
                          {details.creditScore !== null ? (
                            <span className={`font-semibold font-mono px-2 py-0.5 rounded text-[10px] border ${
                              details.creditScore >= 700 ? 'bg-emerald-950/25 border-emerald-900/30 text-emerald-400' :
                              details.creditScore < 550 ? 'bg-red-950/25 border-red-900/30 text-red-400' :
                              'bg-amber-950/25 border-amber-900/30 text-amber-400'
                            }`}>
                              {details.creditScore}
                            </span>
                          ) : (
                            <span className="text-zinc-500 font-mono">N/A</span>
                          )}
                        </span>
                        <span className="text-zinc-500 font-medium">Status:</span>
                        <span className="text-right font-bold text-white uppercase text-[10px]">{details.status.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-950/30 p-4 rounded-lg border border-zinc-850 space-y-3">
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider border-b border-zinc-900 pb-1.5">Uploaded Documents</h4>
                    <div className="space-y-2">
                      {details.documents.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic">No files uploaded.</p>
                      ) : (
                        details.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between p-2.5 bg-zinc-900/40 border border-zinc-850 rounded-lg text-xs">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-zinc-400" />
                              <div>
                                <p className="text-white font-medium">{doc.fileName}</p>
                                <p className="text-[9px] text-zinc-500">
                                  {doc.documentType.replace('_', ' ')} • {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <a
                              href={`http://localhost:8080/api/documents/${doc.id}/content`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg text-xs font-semibold border border-zinc-800 transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </a>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {details.status === 'UNDER_REVIEW' && (
                    <div className="border-t border-zinc-900 pt-6 flex flex-wrap gap-3">
                      <button
                        onClick={() => { setDecisionType('APPROVE'); setDecisionComment(''); }}
                        className={`flex-1 min-w-[120px] py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                          decisionType === 'APPROVE'
                            ? 'bg-white text-zinc-950 border-white font-bold'
                            : 'bg-zinc-900 hover:bg-zinc-850 border-zinc-800 text-zinc-200'
                        }`}
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => { setDecisionType('REJECT'); setDecisionComment(''); setDecisionReasonCode(''); }}
                        className={`flex-1 min-w-[120px] py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                          decisionType === 'REJECT'
                            ? 'bg-white text-zinc-950 border-white font-bold'
                            : 'bg-zinc-900 hover:bg-zinc-850 border-zinc-800 text-zinc-200'
                        }`}
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                      <button
                        onClick={() => { setDecisionType('REQUEST_DOCS'); setDecisionComment(''); }}
                        className={`flex-1 min-w-[120px] py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                          decisionType === 'REQUEST_DOCS'
                            ? 'bg-white text-zinc-950 border-white font-bold'
                            : 'bg-zinc-900 hover:bg-zinc-850 border-zinc-800 text-zinc-200'
                        }`}
                      >
                        <FileQuestion className="w-4 h-4" /> Request Docs
                      </button>
                    </div>
                  )}

                  {decisionType !== null && (
                    <form onSubmit={handleSingleDecision} className="bg-zinc-900/30 border border-zinc-850 p-4 rounded-lg space-y-4 animate-fadeIn">
                      <h4 className="text-xs font-bold text-zinc-300">
                        {decisionType === 'APPROVE' && 'Approve Loan Application'}
                        {decisionType === 'REJECT' && 'Reject Loan Application'}
                        {decisionType === 'REQUEST_DOCS' && 'Request Additional Documentation'}
                      </h4>

                      {decisionType === 'REJECT' && (
                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase tracking-widest block mb-1">Reason Code</label>
                          <input
                            type="text"
                            required
                            value={decisionReasonCode}
                            onChange={(e) => setDecisionReasonCode(e.target.value)}
                            placeholder="e.g. INSUFFICIENT_INCOME"
                            className="w-full px-3 py-2 bg-zinc-900/30 border border-zinc-850 rounded-lg text-xs text-white focus:outline-none focus:border-zinc-500"
                          />
                        </div>
                      )}

                      <div>
                        <label className="text-[9px] text-zinc-500 uppercase tracking-widest block mb-1">Mandatory Review Comment</label>
                        <textarea
                          required
                          rows={3}
                          value={decisionComment}
                          onChange={(e) => setDecisionComment(e.target.value)}
                          placeholder="Write feedback/reasons here..."
                          className="w-full px-3 py-2 bg-zinc-900/30 border border-zinc-850 rounded-lg text-xs text-white focus:outline-none focus:border-zinc-500 resize-none"
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDecisionType(null)}
                          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg text-xs font-semibold border border-zinc-800 transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={decisionSubmitting}
                          className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-bold rounded-lg text-xs transition-colors cursor-pointer"
                        >
                          {decisionSubmitting ? 'Recording...' : 'Record Decision'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : (
                <p className="text-zinc-500 italic text-center py-6">Could not load application details.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
