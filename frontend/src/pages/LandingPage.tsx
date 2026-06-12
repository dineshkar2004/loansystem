import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, ArrowRight, ShieldCheck, Zap, Sparkles, TrendingUp } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col relative overflow-hidden font-sans">
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Landmark className="w-6 h-6 text-zinc-100" />
          <span className="font-bold text-lg text-white tracking-wider">
            GLOBAL LEND
          </span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="px-4 py-2 bg-white text-zinc-950 hover:bg-zinc-200 rounded-lg text-xs font-semibold transition-colors"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto z-10 mt-16 mb-24">
        <div className="inline-flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800/80 py-1 px-3.5 rounded-full text-[10px] text-zinc-400 font-mono tracking-wide mb-6">
          <Sparkles className="w-3 h-3 text-zinc-400" />
          NEXT-GENERATION LOAN ORIGINATION
        </div>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6 leading-tight max-w-3xl">
          Smarter Loans. <span className="text-zinc-400 font-medium">Instant Decisions.</span>
        </h1>

        <p className="text-zinc-400 text-sm md:text-md max-w-xl mb-10 leading-relaxed font-normal">
          Apply for personal or home loans digitally. Get automated credit scoring, secure storage, and real-time approval status in under 30 seconds.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center w-full sm:w-auto">
          <button
            onClick={() => navigate('/signup')}
            className="w-full sm:w-auto px-6 py-3 bg-white text-zinc-950 font-semibold rounded-lg hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 text-xs"
          >
            Apply for a Loan
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto px-6 py-3 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-semibold rounded-lg transition-colors border border-zinc-800 text-xs"
          >
            Dashboard Login
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-24">
          <div className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 p-6 rounded-lg text-left transition-colors">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 mb-4">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">Automated Scoring</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Integrated credit engine delivers instantaneous approval for scores over 700.
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 p-6 rounded-lg text-left transition-colors">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 mb-4">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">PII Encryption</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              All personal data (PAN, Income, DOB) is encrypted at rest using enterprise-grade AES-256.
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 p-6 rounded-lg text-left transition-colors">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 mb-4">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white mb-2">Real-Time Tracker</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Track the exact stage of your application, from initial draft directly to letter generation.
            </p>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-zinc-900 text-center text-[10px] text-zinc-600 z-10 bg-zinc-950">
        © 2026 Global Banking Corporation. All rights reserved.
      </footer>
    </div>
  );
};

