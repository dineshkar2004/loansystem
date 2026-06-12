import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { InactivityTimer } from '../components/InactivityTimer';
import { StatusTracker } from '../components/StatusTracker';
import { EMICalculator } from '../components/EMICalculator';
import { DocumentUpload } from '../components/DocumentUpload';
import { AlertCircle, FileDown, CheckCircle2, ChevronRight, ChevronLeft, Sparkles, RefreshCcw } from 'lucide-react';
import API from '../services/api';

interface LoanApplication {
  id: number;
  referenceNumber: string;
  loanType: 'PERSONAL' | 'HOME';
  loanAmount: number;
  tenureMonths: number;
  monthlyIncome: number | null;
  status: string;
  creditScore: number | null;
  decisionDate: string | null;
  reasonCode: string | null;
  recheckGuidance: string | null;
  officerComment: string | null;
  createdAt: string;
}

export const ApplicantDashboard: React.FC = () => {
  const [app, setApp] = useState<LoanApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [loanType, setLoanType] = useState<'PERSONAL' | 'HOME'>('PERSONAL');
  const [amount, setAmount] = useState(100000);
  const [tenure, setTenure] = useState(24);
  const [documentsUploaded, setDocumentsUploaded] = useState(0);

  const fetchApplication = async () => {
    try {
      const response = await API.get('/api/applications/draft');
      setApp(response.data);
      if (response.data) {
        setLoanType(response.data.loanType);
        setAmount(response.data.loanAmount || 100000);
        setTenure(response.data.tenureMonths || 24);
        
        if (response.data.id) {
          fetchDocumentsCount(response.data.id);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load application');
    } finally {
      setLoading(false);
    }
  };

  const fetchDocumentsCount = async (appId: number) => {
    try {
      const response = await API.get(`/api/documents/application/${appId}`);
      setDocumentsUploaded(response.data.length);
    } catch (e) {}
  };

  useEffect(() => {
    fetchApplication();
  }, []);

  const handleSaveDraft = async (silent = false) => {
    if (!app) return;
    try {
      const payload = {
        id: app.id,
        loanType,
        loanAmount: amount,
        tenureMonths: tenure,
        monthlyIncome: app.monthlyIncome
      };
      const response = await API.post('/api/applications/draft', payload);
      setApp(response.data);
      if (!silent) {
        alert('Draft saved successfully!');
      }
    } catch (err: any) {
      if (!silent) {
        setError(err.response?.data?.message || err.message || 'Failed to save draft');
      }
    }
  };

  const handleStepChange = async (nextStep: number) => {
    await handleSaveDraft(true);
    setCurrentStep(nextStep);
  };

  const handleSubmit = async () => {
    if (!app) return;
    setError(null);
    setSubmitting(true);

    try {
      await handleSaveDraft(true);
      const response = await API.post(`/api/applications/${app.id}/submit`);
      setApp(response.data);
      alert('Application submitted successfully!');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const downloadSanctionLetter = async () => {
    if (!app) return;
    try {
      const response = await API.get(`/api/applications/${app.id}/sanction-letter`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `SanctionLetter_${app.referenceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err: any) {
      alert('Failed to download sanction letter.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-white">
        <RefreshCcw className="w-8 h-8 animate-spin text-brand-400" />
      </div>
    );
  }

  const isEditable = app?.status === 'DRAFT' || app?.status === 'ADDITIONAL_DOCS_REQUESTED';

  return (
    <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-16">
        {error && (
          <div className="mb-6 text-xs text-red-400 bg-red-500/10 p-4 rounded-xl border border-red-500/15 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {app ? (
          <div className="space-y-8">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-0.5">Reference ID</span>
                <h2 className="text-xl font-mono font-bold text-white flex items-center gap-2">
                  {app.referenceNumber}
                </h2>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-0.5">Application Status</span>
                <span className={`text-sm font-semibold py-1 px-3.5 rounded-full ${
                  app.status === 'APPROVED' ? 'bg-emerald-500/15 text-emerald-400' :
                  app.status === 'REJECTED' ? 'bg-red-500/15 text-red-400' :
                  app.status === 'ADDITIONAL_DOCS_REQUESTED' ? 'bg-amber-500/15 text-amber-400' :
                  'bg-brand-500/15 text-brand-300'
                }`}>
                  {app.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/5 shadow-md">
              <h3 className="text-sm font-bold text-gray-300 mb-6">Processing Pipeline</h3>
              <StatusTracker status={app.status} />
            </div>

            {isEditable ? (
              <div className="glass-panel p-8 rounded-2xl border border-white/5 shadow-xl space-y-6">
                <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${currentStep === 1 ? 'bg-brand-500 text-white' : 'bg-slate-800 text-gray-400'}`}>1</div>
                  <span className={`text-xs font-semibold ${currentStep === 1 ? 'text-white' : 'text-gray-400'}`}>Loan Type</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${currentStep === 2 ? 'bg-brand-500 text-white' : 'bg-slate-800 text-gray-400'}`}>2</div>
                  <span className={`text-xs font-semibold ${currentStep === 2 ? 'text-white' : 'text-gray-400'}`}>Parameters</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${currentStep === 3 ? 'bg-brand-500 text-white' : 'bg-slate-800 text-gray-400'}`}>3</div>
                  <span className={`text-xs font-semibold ${currentStep === 3 ? 'text-white' : 'text-gray-400'}`}>Documents</span>
                </div>

                {currentStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-white">Choose Loan Purpose</h3>
                    <p className="text-gray-400 text-xs">Select the purpose of your credit application.</p>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setLoanType('PERSONAL')}
                        className={`p-6 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                          loanType === 'PERSONAL'
                            ? 'border-brand-500 bg-brand-500/5 text-white'
                            : 'border-white/5 bg-slate-900/50 hover:bg-slate-900 text-gray-400'
                        }`}
                      >
                        <span className="font-bold text-md text-white">Personal Loan</span>
                        <span className="text-xs text-gray-400">Fixed rate of 12.0% p.a. Flexible terms up to 60 months.</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoanType('HOME')}
                        className={`p-6 rounded-xl border text-left transition-all flex flex-col gap-2 ${
                          loanType === 'HOME'
                            ? 'border-brand-500 bg-brand-500/5 text-white'
                            : 'border-white/5 bg-slate-900/50 hover:bg-slate-900 text-gray-400'
                        }`}
                      >
                        <span className="font-bold text-md text-white">Home Loan</span>
                        <span className="text-xs text-gray-400">Fixed rate of 8.5% p.a. Extended terms up to 120 months.</span>
                      </button>
                    </div>

                    <div className="flex justify-end pt-6">
                      <button
                        onClick={() => handleStepChange(2)}
                        className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-colors"
                      >
                        Next step <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-white">Select Loan Amount & Tenure</h3>
                    <EMICalculator
                      amount={amount}
                      tenure={tenure}
                      loanType={loanType}
                      onAmountChange={setAmount}
                      onTenureChange={setTenure}
                    />

                    <div className="flex justify-between pt-6">
                      <button
                        onClick={() => handleStepChange(1)}
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs flex items-center gap-1 transition-colors border border-white/5"
                      >
                        <ChevronLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        onClick={() => handleStepChange(3)}
                        className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-colors"
                      >
                        Next step <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-white font-semibold">Upload Required Documents</h3>
                    <p className="text-gray-400 text-xs">Upload scanned copies in PDF or JPEG. Files must not exceed 5MB.</p>

                    <div className="space-y-4">
                      <DocumentUpload
                        applicationId={app.id}
                        documentType="ID_PROOF"
                        label="1. ID Proof (PAN / Passport)"
                        onUploadSuccess={() => fetchDocumentsCount(app.id)}
                      />
                      <DocumentUpload
                        applicationId={app.id}
                        documentType="SALARY_SLIP"
                        label="2. Salary Slip (Last 3 Months)"
                        onUploadSuccess={() => fetchDocumentsCount(app.id)}
                      />
                      <DocumentUpload
                        applicationId={app.id}
                        documentType="BANK_STATEMENT"
                        label="3. Bank Statement (Last 6 Months)"
                        onUploadSuccess={() => fetchDocumentsCount(app.id)}
                      />
                    </div>

                    <div className="flex justify-between items-center border-t border-white/5 pt-6">
                      <button
                        onClick={() => handleStepChange(2)}
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs flex items-center gap-1 transition-colors border border-white/5"
                      >
                        <ChevronLeft className="w-4 h-4" /> Back
                      </button>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleSaveDraft()}
                          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-gray-300 font-semibold rounded-xl text-xs border border-white/5 transition-all"
                        >
                          Save Draft
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={submitting || documentsUploaded === 0}
                          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-gray-500 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1 shadow-lg shadow-emerald-500/20"
                        >
                          {submitting ? 'Evaluating...' : 'Submit Application'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {app.status === 'APPROVED' && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-4 shadow-xl">
                    <div className="flex justify-center text-emerald-400">
                      <CheckCircle2 className="w-16 h-16 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Congratulations!</h3>
                    <p className="text-gray-300 max-w-lg mx-auto text-sm leading-relaxed">
                      Your loan application has been fully sanctioned by our lending system. Download your official sanction letter below to review rate terms.
                    </p>
                    <button
                      onClick={downloadSanctionLetter}
                      className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 mx-auto transition-all shadow-lg shadow-emerald-500/25"
                    >
                      <FileDown className="w-4.5 h-4.5" />
                      Download Sanction Letter (PDF)
                    </button>
                  </div>
                )}

                {app.status === 'REJECTED' && (
                  <div className="bg-red-500/10 border border-red-500/20 p-8 rounded-2xl text-center space-y-4 shadow-xl">
                    <div className="flex justify-center text-red-500">
                      <AlertCircle className="w-16 h-16" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Application Review Completed</h3>
                    <p className="text-gray-300 max-w-xl mx-auto text-sm leading-relaxed">
                      Unfortunately, your loan request could not be approved at this time.
                    </p>
                    
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 text-left max-w-lg mx-auto space-y-2">
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Reason Details</span>
                      <p className="text-xs text-red-400 font-mono font-semibold">Code: {app.reasonCode}</p>
                      <p className="text-xs text-gray-300 leading-relaxed mt-1">{app.recheckGuidance}</p>
                    </div>
                  </div>
                )}

                {(app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW') && (
                  <div className="bg-brand-500/10 border border-brand-500/20 p-8 rounded-2xl text-center space-y-4 shadow-xl">
                    <div className="flex justify-center text-brand-400">
                      <RefreshCcw className="w-16 h-16 animate-spin" style={{ animationDuration: '4s' }} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Under Evaluation</h3>
                    <p className="text-gray-300 max-w-lg mx-auto text-sm leading-relaxed">
                      Our system is scoring your profile details and verifying your uploaded documents. Check back shortly for status updates.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center p-12 bg-slate-900 rounded-2xl border border-white/5">
            <p className="text-gray-400 text-sm">No active loan applications found.</p>
          </div>
        )}
      </main>
    </div>
  );
};
