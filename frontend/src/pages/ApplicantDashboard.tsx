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
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <RefreshCcw className="w-6 h-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  const isEditable = app?.status === 'DRAFT' || app?.status === 'ADDITIONAL_DOCS_REQUESTED';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <Navbar />
      <InactivityTimer />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 pb-20">
        {error && (
          <div className="mb-6 text-xs text-red-400 bg-red-950/20 p-4 rounded-lg border border-red-900/50 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {app ? (
          <div className="space-y-6">
            <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-none">
              <div>
                <span className="text-[9px] text-zinc-500 uppercase tracking-widest block mb-0.5">Reference ID</span>
                <h2 className="text-md font-mono font-bold text-white tracking-wide">
                  {app.referenceNumber}
                </h2>
              </div>
              <div>
                <span className="text-[9px] text-zinc-500 uppercase tracking-widest block mb-0.5">Status</span>
                <span className={`text-[11px] font-semibold py-1 px-3 rounded border ${
                  app.status === 'APPROVED' ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' :
                  app.status === 'REJECTED' ? 'bg-red-950/20 border-red-900/40 text-red-400' :
                  app.status === 'ADDITIONAL_DOCS_REQUESTED' ? 'bg-amber-950/20 border-amber-900/40 text-amber-400' :
                  'bg-zinc-900 border-zinc-800 text-zinc-300'
                }`}>
                  {app.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="bg-zinc-950 p-5 rounded-lg border border-zinc-800 shadow-none">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-4">Processing Pipeline</h3>
              <StatusTracker status={app.status} />
            </div>

            {isEditable ? (
              <div className="bg-zinc-950 p-6 rounded-lg border border-zinc-800 shadow-none space-y-6">
                <div className="flex items-center gap-2 mb-6 border-b border-zinc-900 pb-4 text-[10px] font-mono tracking-wide font-medium">
                  <span className={currentStep === 1 ? 'text-white' : 'text-zinc-550'}>01 PURPOSE</span>
                  <ChevronRight className="w-3 h-3 text-zinc-700" />
                  <span className={currentStep === 2 ? 'text-white' : 'text-zinc-550'}>02 DETAILS</span>
                  <ChevronRight className="w-3 h-3 text-zinc-700" />
                  <span className={currentStep === 3 ? 'text-white' : 'text-zinc-550'}>03 DOCUMENTS</span>
                </div>

                {currentStep === 1 && (
                  <div className="space-y-4">
                    <h3 className="text-base font-bold text-white">Choose Loan Purpose</h3>
                    <p className="text-zinc-400 text-xs font-normal">Select the purpose of your credit application.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => setLoanType('PERSONAL')}
                        className={`p-5 rounded-lg border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                          loanType === 'PERSONAL'
                            ? 'border-zinc-300 bg-zinc-900/30 text-white'
                            : 'border-zinc-900 bg-zinc-950 hover:bg-zinc-900/20 text-zinc-400'
                        }`}
                      >
                        <span className="font-semibold text-sm text-white">Personal Loan</span>
                        <span className="text-[11px] text-zinc-500 leading-normal">Fixed rate of 12.0% p.a. Flexible terms up to 60 months.</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLoanType('HOME')}
                        className={`p-5 rounded-lg border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                          loanType === 'HOME'
                            ? 'border-zinc-300 bg-zinc-900/30 text-white'
                            : 'border-zinc-900 bg-zinc-950 hover:bg-zinc-900/20 text-zinc-400'
                        }`}
                      >
                        <span className="font-semibold text-sm text-white">Home Loan</span>
                        <span className="text-[11px] text-zinc-500 leading-normal">Fixed rate of 8.5% p.a. Extended terms up to 120 months.</span>
                      </button>
                    </div>

                    <div className="flex justify-end pt-6">
                      <button
                        onClick={() => handleStepChange(2)}
                        className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        Next step <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-6">
                    <h3 className="text-base font-bold text-white">Select Loan Amount & Tenure</h3>
                    <EMICalculator
                      amount={amount}
                      tenure={tenure}
                      loanType={loanType}
                      onAmountChange={setAmount}
                      onTenureChange={setTenure}
                    />

                    <div className="flex justify-between pt-6 border-t border-zinc-900">
                      <button
                        onClick={() => handleStepChange(1)}
                        className="px-4 py-2 bg-transparent text-zinc-300 hover:text-white hover:bg-zinc-900 font-semibold rounded-lg text-xs border border-zinc-800 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Back
                      </button>
                      <button
                        onClick={() => handleStepChange(3)}
                        className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        Next step <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-base font-bold text-white">Upload Required Documents</h3>
                      <p className="text-zinc-500 text-xs font-normal mt-1">Upload clear scanned files in PDF or JPEG. Limit 5MB.</p>
                    </div>

                    <div className="space-y-4 pt-2">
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

                    <div className="flex justify-between items-center border-t border-zinc-900 pt-6">
                      <button
                        onClick={() => handleStepChange(2)}
                        className="px-4 py-2 bg-transparent text-zinc-300 hover:text-white hover:bg-zinc-900 font-semibold rounded-lg text-xs border border-zinc-800 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Back
                      </button>

                      <div className="flex gap-3">
                        <button
                          onClick={() => handleSaveDraft()}
                          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg text-xs border border-zinc-800 transition-colors cursor-pointer font-medium"
                        >
                          Save Draft
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={submitting || documentsUploaded === 0}
                          className="px-5 py-2 bg-white hover:bg-zinc-200 disabled:bg-zinc-900 disabled:text-zinc-650 text-zinc-950 font-semibold rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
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
                  <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-lg text-center space-y-4 shadow-none">
                    <div className="flex justify-center text-zinc-200">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Application Sanctioned</h3>
                    <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed font-normal">
                      Your loan application has been sanctioned. Download your official sanction letter below to review rate terms and repayments.
                    </p>
                    <button
                      onClick={downloadSanctionLetter}
                      className="px-4 py-2 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-lg text-xs flex items-center gap-2 mx-auto transition-colors cursor-pointer"
                    >
                      <FileDown className="w-4 h-4" />
                      Download Sanction Letter (PDF)
                    </button>
                  </div>
                )}

                {app.status === 'REJECTED' && (
                  <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-lg text-center space-y-4 shadow-none">
                    <div className="flex justify-center text-red-500">
                      <AlertCircle className="w-12 h-12" />
                    </div>
                    <h3 className="text-lg font-bold text-white">Application Review Completed</h3>
                    <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed font-normal">
                      Unfortunately, your loan request could not be approved at this time.
                    </p>
                    
                    <div className="bg-zinc-900/30 p-4 rounded-lg border border-zinc-850 text-left max-w-md mx-auto space-y-1.5">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-widest block">Reason Details</span>
                      <p className="text-[11px] text-red-400 font-mono font-semibold">Reason Code: {app.reasonCode}</p>
                      <p className="text-xs text-zinc-400 leading-relaxed font-normal mt-1">{app.recheckGuidance}</p>
                    </div>
                  </div>
                )}

                {(app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW') && (
                  <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-lg text-center space-y-4 shadow-none">
                    <div className="flex justify-center text-zinc-400">
                      <RefreshCcw className="w-12 h-12 animate-spin text-zinc-500" style={{ animationDuration: '4s' }} />
                    </div>
                    <h3 className="text-lg font-bold text-white">Under Evaluation</h3>
                    <p className="text-zinc-400 max-w-md mx-auto text-xs leading-relaxed font-normal">
                      Our systems are scoring your profile details and verifying your uploaded documents. Check back shortly for status updates.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center p-12 bg-zinc-950 rounded-lg border border-zinc-800">
            <p className="text-zinc-500 text-xs">No active loan applications found.</p>
          </div>
        )}
      </main>
    </div>
  );
};

