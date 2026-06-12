import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ApplicantDashboard } from './pages/ApplicantDashboard';
import { OfficerDashboard } from './pages/OfficerDashboard';
import { ComplianceDashboard } from './pages/ComplianceDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthGuard } from './components/AuthGuard';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />

          <Route element={<AuthGuard allowedRoles={['APPLICANT']} />}>
            <Route path="/applicant-dashboard" element={<ApplicantDashboard />} />
          </Route>

          <Route element={<AuthGuard allowedRoles={['LOAN_OFFICER']} />}>
            <Route path="/officer-dashboard" element={<OfficerDashboard />} />
          </Route>

          <Route element={<AuthGuard allowedRoles={['COMPLIANCE']} />}>
            <Route path="/compliance-dashboard" element={<ComplianceDashboard />} />
          </Route>

          <Route element={<AuthGuard allowedRoles={['ADMIN']} />}>
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
