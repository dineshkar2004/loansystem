import React from 'react';
import { CheckCircle2, Clock, FileText, AlertCircle, XCircle } from 'lucide-react';

interface StatusTrackerProps {
  status: string;
}

export const StatusTracker: React.FC<StatusTrackerProps> = ({ status }) => {
  const normalized = status.toUpperCase();
  
  const steps = [
    { label: 'Draft', statuses: ['DRAFT'] },
    { label: 'Submitted', statuses: ['SUBMITTED'] },
    { label: 'Under Review', statuses: ['UNDER_REVIEW', 'ADDITIONAL_DOCS_REQUESTED'] },
    { label: normalized === 'REJECTED' ? 'Rejected' : 'Approved', statuses: ['APPROVED', 'REJECTED'] },
  ];

  const getCurrentStepIndex = () => {
    if (normalized === 'APPROVED' || normalized === 'REJECTED') return 3;
    if (normalized === 'UNDER_REVIEW' || normalized === 'ADDITIONAL_DOCS_REQUESTED') return 2;
    if (normalized === 'SUBMITTED') return 1;
    return 0;
  };

  const currentIdx = getCurrentStepIndex();

  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded-full z-0">
          <div
            className={`h-full rounded-full transition-all duration-500 bg-brand-500`}
            style={{ width: `${(currentIdx / 3) * 100}%` }}
          />
        </div>

        {steps.map((step, idx) => {
          const isCompleted = idx < currentIdx || (idx === 3 && normalized === 'APPROVED');
          const isActive = idx === currentIdx;
          const isFailed = idx === 3 && normalized === 'REJECTED';
          
          let Icon = FileText;
          if (idx === 1) Icon = CheckCircle2;
          if (idx === 2) Icon = Clock;
          if (idx === 3) {
            Icon = isFailed ? XCircle : CheckCircle2;
          }

          let iconColor = 'text-gray-500 bg-slate-900 border-slate-800';
          if (isCompleted) iconColor = 'text-white bg-brand-500 border-brand-400';
          else if (isActive) {
            if (normalized === 'ADDITIONAL_DOCS_REQUESTED') {
              iconColor = 'text-amber-400 bg-amber-500/10 border-amber-500 animate-pulse';
            } else {
              iconColor = 'text-brand-300 bg-brand-500/10 border-brand-500 ring-4 ring-brand-500/10';
            }
          } else if (isFailed) {
            iconColor = 'text-white bg-red-600 border-red-500';
          }

          return (
            <div key={idx} className="flex flex-col items-center z-10 relative">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${iconColor}`}
              >
                {normalized === 'ADDITIONAL_DOCS_REQUESTED' && isActive ? (
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-xs font-semibold mt-2 transition-colors ${
                  isActive
                    ? normalized === 'ADDITIONAL_DOCS_REQUESTED'
                      ? 'text-amber-400'
                      : 'text-brand-300 font-bold'
                    : isFailed
                    ? 'text-red-500 font-bold'
                    : isCompleted
                    ? 'text-white'
                    : 'text-gray-500'
                }`}
              >
                {normalized === 'ADDITIONAL_DOCS_REQUESTED' && isActive ? 'Docs Requested' : step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
