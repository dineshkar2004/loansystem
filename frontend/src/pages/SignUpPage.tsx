import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Landmark, Mail, KeyRound, User as UserIcon, Phone, FileText, Calendar, Wallet, AlertCircle, Sparkles } from 'lucide-react';
import API from '../services/api';

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'APPLICANT' | 'LOAN_OFFICER' | 'COMPLIANCE'>('APPLICANT');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [panError, setPanError] = useState<string | null>(null);
  const [ageError, setAgeError] = useState<string | null>(null);

  const validatePan = (val: string) => {
    const regex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (val && !regex.test(val.toUpperCase())) {
      setPanError('Invalid PAN format (e.g., ABCDE1234F)');
    } else {
      setPanError(null);
    }
  };

  const validateAge = (val: string) => {
    if (!val) return;
    const dob = new Date(val);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    if (age < 18) {
      setAgeError('Must be at least 18 years old to apply');
    } else {
      setAgeError(null);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (role === 'APPLICANT') {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(panNumber.toUpperCase())) {
        setError('Please enter a valid PAN card number (5 letters, 4 digits, 1 letter)');
        return;
      }
      if (ageError) {
        setError('Applicant must be at least 18 years old');
        return;
      }
      if (Number(monthlyIncome) <= 0) {
        setError('Monthly income must be a positive number');
        return;
      }
    }

    setLoading(true);
    try {
      const payload = {
        email,
        password,
        role,
        fullName: role === 'APPLICANT' ? fullName : undefined,
        phone: role === 'APPLICANT' ? phone : undefined,
        panNumber: role === 'APPLICANT' ? panNumber.toUpperCase() : undefined,
        dateOfBirth: role === 'APPLICANT' ? dateOfBirth : undefined,
        monthlyIncome: role === 'APPLICANT' ? monthlyIncome : undefined,
      };

      const response = await API.post('/api/auth/register', payload);
      const { token, role: returnedRole, userId } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ email, role: returnedRole, id: userId }));
      
      if (returnedRole === 'APPLICANT') {
        navigate('/applicant-dashboard');
      } else if (returnedRole === 'LOAN_OFFICER') {
        navigate('/officer-dashboard');
      } else if (returnedRole === 'COMPLIANCE') {
        navigate('/compliance-dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg z-10 my-8">
        <div className="flex flex-col items-center mb-6">
          <Link to="/" className="flex items-center gap-2 mb-2">
            <Landmark className="w-9 h-9 text-brand-400" />
            <span className="font-bold text-2xl text-white tracking-wider">GLOBAL LEND</span>
          </Link>
          <p className="text-gray-400 text-sm font-medium">Create Your Account</p>
        </div>

        <div className="glass-panel p-8 rounded-2xl border border-white/5 shadow-2xl">
          {error && (
            <div className="mb-6 text-xs text-red-400 bg-red-500/10 p-3.5 rounded-xl border border-red-500/15 flex items-start gap-2">
              <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1.5 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@email.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1.5 font-medium">Password (Min 6 Char)</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1.5 font-medium">Account Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="APPLICANT">Applicant (Retail Customer)</option>
                <option value="LOAN_OFFICER">Loan Officer (Bank employee)</option>
                <option value="COMPLIANCE">Compliance Specialist (Audit)</option>
              </select>
            </div>

            {role === 'APPLICANT' && (
              <div className="border-t border-white/5 pt-4 mt-4 space-y-4">
                <h4 className="text-xs font-bold text-brand-300 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-4 h-4" /> Applicant Profile Details
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1.5 font-medium">Full Name (as in PAN)</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-gray-400 block mb-1.5 font-medium">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+919876543210"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1.5 font-medium">PAN Card Number</label>
                    <div className="relative">
                      <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                      <input
                        type="text"
                        required
                        value={panNumber}
                        onChange={(e) => {
                          setPanNumber(e.target.value);
                          validatePan(e.target.value);
                        }}
                        placeholder="ABCDE1234F"
                        className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-xs text-white focus:outline-none focus:ring-1 ${
                          panError ? 'border-red-500 focus:ring-red-500' : 'border-white/5 focus:border-brand-500 focus:ring-brand-500'
                        }`}
                      />
                    </div>
                    {panError && <span className="text-[10px] text-red-400 mt-1 block">{panError}</span>}
                  </div>

                  <div>
                    <label className="text-xs text-gray-400 block mb-1.5 font-medium">Date of Birth</label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                      <input
                        type="date"
                        required
                        value={dateOfBirth}
                        onChange={(e) => {
                          setDateOfBirth(e.target.value);
                          validateAge(e.target.value);
                        }}
                        className={`w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border rounded-xl text-xs text-white focus:outline-none focus:ring-1 ${
                          ageError ? 'border-red-500 focus:ring-red-500' : 'border-white/5 focus:border-brand-500 focus:ring-brand-500'
                        }`}
                      />
                    </div>
                    {ageError && <span className="text-[10px] text-red-400 mt-1 block">{ageError}</span>}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 block mb-1.5 font-medium">Monthly Income (INR)</label>
                  <div className="relative">
                    <Wallet className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-500" />
                    <input
                      type="number"
                      required
                      min="1"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      placeholder="80000"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-white/5 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>
                
                <div className="text-[11px] text-gray-500 bg-white/5 p-2 rounded-lg italic">
                  Note: PAN starting with 'A' triggers Auto-Approval, 'M' triggers Manual Review, and 'F' triggers Auto-Rejection.
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (role === 'APPLICANT' && (!!panError || !!ageError))}
              className="w-full py-3 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-800 disabled:text-gray-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-brand-500/25 mt-4"
            >
              {loading ? 'Creating Account...' : 'Register Account'}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-white/5 pt-6 text-xs text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:underline font-semibold">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
