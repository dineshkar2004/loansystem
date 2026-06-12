import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import API from '../services/api';

const INACTIVITY_LIMIT = 15 * 60 * 1000;
const WARNING_THRESHOLD = 60 * 1000;

export const InactivityTimer: React.FC = () => {
  const [showWarning, setShowWarning] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const navigate = useNavigate();

  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const warningIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setShowWarning(false);
    navigate('/login', { state: { message: "You have been logged out due to 15 minutes of inactivity." } });
  };

  const keepSessionActive = async () => {
    try {
      await API.get('/api/applications/history').catch(() => {});
    } catch (e) {}
    setShowWarning(false);
    resetTimer();
  };

  const resetTimer = () => {
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);

    setShowWarning(false);

    activityTimeoutRef.current = setTimeout(() => {
      setShowWarning(true);
      setSecondsRemaining(60);

      warningIntervalRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            logout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, INACTIVITY_LIMIT - WARNING_THRESHOLD);
  };

  useEffect(() => {
    const handleActivity = () => {
      if (!showWarning) {
        resetTimer();
      }
    };

    const handleAuthExpired = () => {
      logout();
    };

    const token = localStorage.getItem('token');
    if (token) {
      resetTimer();
      
      window.addEventListener('mousemove', handleActivity);
      window.addEventListener('keydown', handleActivity);
      window.addEventListener('click', handleActivity);
      window.addEventListener('scroll', handleActivity);
      window.addEventListener('auth-expired', handleAuthExpired);
    }

    return () => {
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
      if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);
      
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
      window.removeEventListener('auth-expired', handleAuthExpired);
    };
  }, [navigate, showWarning]);

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-md p-6 rounded-2xl border border-white/10 shadow-2xl text-center">
        <div className="flex justify-center mb-4 text-amber-500">
          <AlertCircle className="w-16 h-16 animate-bounce" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Inactivity Alert</h3>
        <p className="text-gray-300 text-sm mb-6">
          Your session will expire in <span className="font-mono text-amber-400 font-bold">{secondsRemaining}s</span> due to inactivity. Click below to continue your work.
        </p>
        <div className="flex gap-4">
          <button
            onClick={logout}
            className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-lg text-sm transition-colors border border-white/5"
          >
            Logout Now
          </button>
          <button
            onClick={keepSessionActive}
            className="flex-1 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-sm font-semibold transition-colors shadow-lg shadow-brand-500/25"
          >
            Keep Working
          </button>
        </div>
      </div>
    </div>
  );
};
