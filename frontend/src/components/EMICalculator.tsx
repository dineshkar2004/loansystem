import React from 'react';

interface EMICalculatorProps {
  amount: number;
  tenure: number;
  loanType: 'PERSONAL' | 'HOME';
  onAmountChange: (value: number) => void;
  onTenureChange: (value: number) => void;
}

export const EMICalculator: React.FC<EMICalculatorProps> = ({
  amount,
  tenure,
  loanType,
  onAmountChange,
  onTenureChange,
}) => {
  const interestRate = loanType === 'HOME' ? 8.5 : 12.0;

  const calculateEMI = () => {
    if (amount <= 0) return 0;
    const r = (interestRate / 12) / 100;
    const n = tenure;
    const emi = (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return isNaN(emi) ? 0 : emi;
  };

  const emi = calculateEMI();
  const totalPayback = emi * tenure;
  const totalInterest = totalPayback - amount;

  return (
    <div className="glass-card p-6 rounded-xl border border-white/5 space-y-6">
      <h4 className="text-md font-bold text-brand-300">EMI & Payback Estimator</h4>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1 text-gray-300">
            <span>Loan Amount</span>
            <span className="font-mono text-white font-semibold">
              INR {amount.toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="50000"
            max="2000000"
            step="10000"
            value={amount}
            onChange={(e) => onAmountChange(Number(e.target.value))}
            className="w-full accent-brand-500 bg-slate-800 rounded-lg appearance-none h-2 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>INR 50k</span>
            <span>INR 2M</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1 text-gray-300">
            <span>Tenure (Months)</span>
            <span className="font-mono text-white font-semibold">{tenure} Months</span>
          </div>
          <input
            type="range"
            min="12"
            max="120"
            step="6"
            value={tenure}
            onChange={(e) => onTenureChange(Number(e.target.value))}
            className="w-full accent-brand-500 bg-slate-800 rounded-lg appearance-none h-2 cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>12 Months</span>
            <span>120 Months</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-white/5 pt-4 text-center">
        <div>
          <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Monthly EMI</span>
          <span className="text-md font-bold text-white font-mono">
            INR {Math.round(emi).toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Total Interest</span>
          <span className="text-md font-bold text-brand-300 font-mono">
            INR {Math.max(0, Math.round(totalInterest)).toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Total Payback</span>
          <span className="text-md font-bold text-white font-mono">
            INR {Math.max(0, Math.round(totalPayback)).toLocaleString()}
          </span>
        </div>
      </div>
      
      <div className="text-[11px] text-center text-gray-500 italic">
        Estimated at fixed rate of {interestRate}% p.a.
      </div>
    </div>
  );
};
