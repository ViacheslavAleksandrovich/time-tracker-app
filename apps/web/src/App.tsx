import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@ui/sonner';
import { LoginPage, OAuthCallbackPage } from '@/modules/auth';
import { DashboardPage } from '@/modules/dashboard';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { appRoutes } from '@/shared/constants/routes';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to={appRoutes.login} replace />;
}

export function App() {
  return (
    <>
      <Routes>
        <Route path={appRoutes.login} element={<LoginPage />} />
        <Route path={appRoutes.authCallback} element={<OAuthCallbackPage />} />
        <Route
          path={appRoutes.dashboard}
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={appRoutes.login} replace />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
