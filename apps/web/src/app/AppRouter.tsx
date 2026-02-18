import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedLayout } from '@/layouts';
import { LoginPage, OAuthCallbackPage } from '@/modules/auth';
import { DashboardPage } from '@/modules/dashboard';
import { appRoutes } from '@/shared/constants';

export const AppRouter = () => (
  <Routes>
    <Route path={appRoutes.login} element={<LoginPage />} />
    <Route path={appRoutes.authCallback} element={<OAuthCallbackPage />} />
    <Route element={<ProtectedLayout />}>
      <Route path={appRoutes.dashboard} element={<DashboardPage />} />
    </Route>
    <Route path="*" element={<Navigate to={appRoutes.login} replace />} />
  </Routes>
);
