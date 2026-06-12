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
    <nav className="sticky top-0 z-40 bg-zinc-950 border-b border-zinc-800 py-4 px-6 mb-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-white hover:opacity-90 transition-opacity">
          <Landmark className="w-6 h-6 text-zinc-100" />
          <span className="font-bold text-lg tracking-wider text-white">
            GLOBAL LEND
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-zinc-900 py-1 px-3 rounded-lg border border-zinc-800">
            <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-xs text-zinc-300 font-medium">{user.email}</span>
            <span className="text-[10px] bg-zinc-800 text-zinc-400 py-0.5 px-1.5 rounded font-mono uppercase tracking-wider">
              {user.role.replace('_', ' ')}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 py-1.5 px-3.5 rounded-lg border border-zinc-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};
