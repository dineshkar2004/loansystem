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
    } else if (role === 'ADMIN') {
      navigate('/admin-dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <Landmark className="w-7 h-7 text-zinc-100" />
            <span className="font-bold text-xl text-white tracking-wider">GLOBAL LEND</span>
          </Link>
          <p className="text-zinc-500 text-xs">Secure Portal Login</p>
        </div>

        <div className="bg-zinc-950 p-8 rounded-lg border border-zinc-800 shadow-none">
          <div className="flex bg-zinc-900/50 p-1 rounded-lg border border-zinc-800/80 mb-6">
            <button
              onClick={() => {
                setActiveTab('password');
                setError(null);
                setOtpSuccessMessage(null);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'password' ? 'bg-zinc-800 text-white shadow-none' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Password Login
            </button>
            <button
              onClick={() => {
                setActiveTab('otp');
                setError(null);
              }}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'otp' ? 'bg-zinc-800 text-white shadow-none' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              OTP Login
            </button>
          </div>

          {infoMessage && (
            <div className="mb-4 text-xs text-zinc-300 bg-zinc-900 border border-zinc-800 p-3 rounded-lg flex items-start gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-zinc-400" />
              <span>{infoMessage}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 text-xs text-red-400 bg-red-950/20 p-3 rounded-lg border border-red-900/50 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {otpSuccessMessage && (
            <div className="mb-4 text-xs text-emerald-400 bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/50 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{otpSuccessMessage}</span>
            </div>
          )}

          {activeTab === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1.5 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-4 py-2.5 bg-zinc-900/30 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-650 focus:border-zinc-500 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-400 block mb-1.5 font-medium">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 bg-zinc-900/30 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-650 focus:border-zinc-500 focus:outline-none focus:ring-0"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-550 hover:text-zinc-350"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-white text-zinc-950 rounded-lg text-xs font-semibold hover:bg-zinc-200 transition-colors mt-4 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpLogin} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1.5 font-medium">Email Address</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full pl-9 pr-4 py-2.5 bg-zinc-900/30 border border-zinc-800 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-650 focus:border-zinc-500 focus:outline-none focus:ring-0"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg text-[10px] font-semibold border border-zinc-800 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    Send OTP
                  </button>
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="text-xs text-zinc-400 block mb-1.5 font-medium">6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full text-center tracking-widest font-mono py-2.5 bg-zinc-900/30 border border-zinc-800 rounded-lg text-md text-white focus:outline-none focus:border-zinc-500 focus:ring-0"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !otpSent}
                className="w-full py-2.5 bg-white disabled:bg-zinc-900 text-zinc-950 disabled:text-zinc-600 rounded-lg text-xs font-semibold hover:bg-zinc-200 transition-colors mt-4 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify & Login'}
              </button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-zinc-900 pt-6 text-xs text-zinc-500">
            Don't have an account?{' '}
            <Link to="/signup" className="text-zinc-200 hover:underline font-semibold ml-1">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
