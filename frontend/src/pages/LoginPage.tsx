import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Landmark, Eye, EyeOff, ShieldCheck, Mail, KeyRound, AlertCircle, Sparkles, Send } from 'lucide-react';
import API from '../services/api';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'password' | 'otp'>('password');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpEmail, setOtpEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSuccessMessage, setOtpSuccessMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    if (location.state && (location.state as any).message) {
      setInfoMessage((location.state as any).message);
    }
  }, [location]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setLoading(true);

    try {
      const response = await API.post('/api/auth/login', { email, password });
      const { token, role, userId } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ email, role, id: userId }));
      
      redirectUser(role);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.MouseEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    if (!otpEmail) {
      setError('Please enter your email to receive OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await API.post(`/api/auth/otp/send?email=${encodeURIComponent(otpEmail)}`);
      setOtpSent(true);
      setOtpSuccessMessage(response.data.message || 'Mock OTP dispatched! View the backend console logs.');
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await API.post('/api/auth/otp/login', { email: otpEmail, otp: otpCode });
      const { token, role, userId } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ email: otpEmail, role, id: userId }));
      
      redirectUser(role);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const redirectUser = (role: string) => {
    if (role === 'APPLICANT') {
      navigate('/applicant-dashboard');
    } else if (role === 'LOAN_OFFICER') {
      navigate('/officer-dashboard');
    } else if (role === 'COMPLIANCE') {
      navigate('/compliance-dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <Landmark className="w-9 h-9 text-brand-400" />
            <span className="font-bold text-2xl text-white tracking-wider">GLOBAL LEND</span>
          </Link>
          <p className="text-gray-400 text-sm">Secure Portal Login</p>
        </div>

        <div className="glass-panel p-8 rounded-2xl border border-white/5 shadow-2xl">
          <div className="flex bg-slate-900 p-1.5 rounded-xl border border-white/5 mb-6">
            <button
              onClick={() => {
                setActiveTab('password');
                setError(null);
                setOtpSuccessMessage(null);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'password' ? 'bg-brand-500 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              Password Login
            </button>
            <button
              onClick={() => {
                setActiveTab('otp');
                setError(null);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'otp' ? 'bg-brand-500 text-white shadow' : 'text-gray-400 hover:text-white'
              }`}
            >
              OTP Login
            </button>
          </div>

          {infoMessage && (
            <div className="mb-4 text-xs text-brand-300 bg-brand-500/10 p-3 rounded-lg border border-brand-500/15 flex items-start gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{infoMessage}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 text-xs text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/15 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {otpSuccessMessage && (
            <div className="mb-4 text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/15 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{otpSuccessMessage}</span>
            </div>
          )}

          {activeTab === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1.5 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1.5 font-medium">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 bg-slate-900/60 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-brand-500/25 mt-2 flex items-center justify-center gap-2"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpLogin} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1.5 font-medium">Email Address</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="email"
                      required
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-white/5 rounded-xl text-sm text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="px-4 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-semibold border border-white/5 transition-colors flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send OTP
                  </button>
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5 font-medium">6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full text-center tracking-widest font-mono py-3 bg-slate-900/60 border border-white/5 rounded-xl text-lg text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !otpSent}
                className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-800 disabled:text-gray-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-brand-500/25 mt-2 flex items-center justify-center gap-2"
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-white/5 pt-6 text-xs text-gray-400">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand-400 hover:underline font-semibold">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
