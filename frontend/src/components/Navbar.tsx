import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Landmark, LogOut, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="glass-panel sticky top-0 z-40 border-b border-white/5 py-4 px-6 mb-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white hover:opacity-95 transition-opacity">
          <Landmark className="w-8 h-8 text-brand-400" />
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            GLOBAL LEND
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-white/5 py-1.5 px-3 rounded-full border border-white/5">
            <UserIcon className="w-4 h-4 text-brand-300" />
            <span className="text-sm text-gray-300 font-medium">{user.email}</span>
            <span className="text-xs bg-brand-500/20 text-brand-300 py-0.5 px-2 rounded-full font-bold uppercase tracking-wider scale-90">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-colors bg-slate-800/40 hover:bg-slate-800 py-2 px-4 rounded-xl border border-white/5"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};
