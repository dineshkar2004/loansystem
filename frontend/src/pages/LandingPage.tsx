import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, ArrowRight, ShieldCheck, Zap, Sparkles, TrendingUp } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-radial from-[#1e1e38] via-[#0b0f19] to-[#0b0f19] text-white flex flex-col relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Landmark className="w-8 h-8 text-brand-400" />
          <span className="font-bold text-xl bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent tracking-wider">
            GLOBAL LEND
          </span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/login')}
            className="px-5 py-2 text-sm font-semibold text-gray-300 hover:text-white transition-colors"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-brand-500/25"
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 max-w-4xl mx-auto z-10 mt-12 mb-16">
        <div className="inline-flex items-center gap-1.5 bg-white/5 py-1.5 px-3.5 rounded-full border border-white/5 text-xs text-brand-300 font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Next-Generation Loan Origination
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Smarter Loans.{' '}
          <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
            Instant Decisions.
          </span>
        </h1>

        <p className="text-gray-400 text-md md:text-lg max-w-2xl mb-10 leading-relaxed">
          Apply for personal or home loans digitally. Get automated credit scoring, secure S3 uploads, and real-time approval status in under 30 seconds.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => navigate('/signup')}
            className="w-full sm:w-auto px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-brand-500/30 flex items-center justify-center gap-2 group text-md"
          >
            Apply for a Loan
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto px-8 py-4 bg-slate-800/40 hover:bg-slate-800 text-gray-200 hover:text-white font-bold rounded-2xl transition-all border border-white/5 text-md"
          >
            Dashboard Login
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-24">
          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2">Automated Scoring</h3>
            <p className="text-gray-400 text-sm">
              Integrated credit engine delivers instantaneous approval for scores over 700.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2">AES-256 Encrypted PII</h3>
            <p className="text-gray-400 text-sm">
              All personal data (PAN, Income, DOB) is encrypted at rest using industry standards.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl text-left border border-white/5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold mb-2">Real-Time Tracker</h3>
            <p className="text-gray-400 text-sm">
              Track the exact stage of your application, from draft directly to letter generation.
            </p>
          </div>
        </div>
      </main>

      <footer className="py-8 border-t border-white/5 text-center text-xs text-gray-500 z-10 bg-slate-950/20">
        © 2026 Global Banking Corporation. All rights reserved.
      </footer>
    </div>
  );
};
