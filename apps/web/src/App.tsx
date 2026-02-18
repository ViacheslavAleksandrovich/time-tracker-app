import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@ui/sonner';
import { LoginPage, OAuthCallbackPage } from '@/modules/auth';
import { DashboardPage } from '@/modules/dashboard';
import { useAuthInit } from '@/modules/auth/hooks/useAuthInit';
import { ProtectedLayout } from '@/layouts/ProtectedLayout';
import { appRoutes } from '@/shared/constants/routes';

export function App() {
  const { isLoading } = useAuthInit();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route path={appRoutes.login} element={<LoginPage />} />
        <Route path={appRoutes.authCallback} element={<OAuthCallbackPage />} />
        <Route element={<ProtectedLayout />}>
          <Route path={appRoutes.dashboard} element={<DashboardPage />} />
        </Route>
        <Route path="*" element={<Navigate to={appRoutes.login} replace />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
