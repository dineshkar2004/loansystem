import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

interface AuthGuardProps {
  allowedRoles?: string[];
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : null;

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'APPLICANT') return <Navigate to="/applicant-dashboard" replace />;
    if (user.role === 'LOAN_OFFICER') return <Navigate to="/officer-dashboard" replace />;
    if (user.role === 'COMPLIANCE') return <Navigate to="/compliance-dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
