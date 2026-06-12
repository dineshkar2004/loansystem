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
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-zinc-900 rounded z-0">
          <div
            className="h-full transition-all duration-500 bg-white"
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

          let iconColor = 'text-zinc-600 bg-zinc-950 border-zinc-850';
          if (isCompleted) iconColor = 'text-zinc-950 bg-white border-white';
          else if (isActive) {
            if (normalized === 'ADDITIONAL_DOCS_REQUESTED') {
              iconColor = 'text-amber-400 bg-zinc-950 border-amber-900/50';
            } else {
              iconColor = 'text-white bg-zinc-950 border-zinc-300';
            }
          } else if (isFailed) {
            iconColor = 'text-red-400 bg-zinc-950 border-red-900/50';
          }

          return (
            <div key={idx} className="flex flex-col items-center z-10 relative">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${iconColor}`}
              >
                {normalized === 'ADDITIONAL_DOCS_REQUESTED' && isActive ? (
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-[10px] font-mono uppercase mt-2 tracking-wider transition-colors ${
                  isActive
                    ? normalized === 'ADDITIONAL_DOCS_REQUESTED'
                      ? 'text-amber-450 font-bold'
                      : 'text-white font-bold'
                    : isFailed
                    ? 'text-red-400 font-bold'
                    : isCompleted
                    ? 'text-zinc-300'
                    : 'text-zinc-600'
                }`}
              >
                {normalized === 'ADDITIONAL_DOCS_REQUESTED' && isActive ? 'Docs Req' : step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
