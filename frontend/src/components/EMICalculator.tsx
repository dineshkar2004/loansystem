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
    <div className="bg-zinc-950 p-6 rounded-lg border border-zinc-800 space-y-6 shadow-none">
      <h4 className="text-xs font-semibold text-zinc-350 uppercase tracking-wider">EMI & Payback Estimator</h4>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1.5 text-zinc-450">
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
            className="w-full accent-white bg-zinc-900 rounded-lg appearance-none h-1.5 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-550 mt-1">
            <span>INR 50k</span>
            <span>INR 2M</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5 text-zinc-450">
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
            className="w-full accent-white bg-zinc-900 rounded-lg appearance-none h-1.5 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-550 mt-1">
            <span>12 Months</span>
            <span>120 Months</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 border-t border-zinc-900 pt-4 text-center">
        <div>
          <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">Monthly EMI</span>
          <span className="text-sm font-bold text-white font-mono">
            INR {Math.round(emi).toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">Total Interest</span>
          <span className="text-sm font-bold text-zinc-300 font-mono">
            INR {Math.max(0, Math.round(totalInterest)).toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">Total Payback</span>
          <span className="text-sm font-bold text-white font-mono">
            INR {Math.max(0, Math.round(totalPayback)).toLocaleString()}
          </span>
        </div>
      </div>
      
      <div className="text-[10px] text-center text-zinc-550 italic">
        Estimated at fixed rate of {interestRate}% p.a.
      </div>
    </div>
  );
};
