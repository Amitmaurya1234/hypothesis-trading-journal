import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { Layout } from './components/Layout';
import { Dashboard } from './features/dashboard/Dashboard';
import { HypothesesList } from './features/hypotheses/HypothesesList';
import { HypothesisDetail } from './features/hypotheses/HypothesisDetail';
import { HypothesisCreate } from './features/hypotheses/HypothesisCreate';
import { ExperimentsList } from './features/experiments/ExperimentsList';
import { ExperimentCreate } from './features/experiments/ExperimentCreate';
import { Journal } from './features/journal/Journal';
import { TradeCreate } from './features/journal/TradeCreate';
import { FormBuilder } from './features/form-builder/FormBuilder';
import { Analytics } from './features/analytics/Analytics';
import { EvidenceReview } from './features/evidence/EvidenceReview';
import { Strategies } from './features/strategies/Strategies';
import { Settings } from './features/settings/Settings';
import { Login } from './features/auth/Login';
import { Signup } from './features/auth/Signup';
import { Onboarding } from './features/onboarding/Onboarding';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { profile, loading } = useAuth();

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            {profile?.onboarding_completed ? <Navigate to="/dashboard" replace /> : <Onboarding />}
          </ProtectedRoute>
        }
      />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            {profile && !profile.onboarding_completed ? <Navigate to="/onboarding" replace /> : <Layout />}
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="hypotheses" element={<HypothesesList />} />
        <Route path="hypotheses/new" element={<HypothesisCreate />} />
        <Route path="hypotheses/:id" element={<HypothesisDetail />} />
        <Route path="experiments" element={<ExperimentsList />} />
        <Route path="experiments/new" element={<ExperimentCreate />} />
        <Route path="journal" element={<Journal />} />
        <Route path="journal/new" element={<TradeCreate />} />
        <Route path="forms" element={<FormBuilder />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="evidence" element={<EvidenceReview />} />
        <Route path="strategies" element={<Strategies />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}