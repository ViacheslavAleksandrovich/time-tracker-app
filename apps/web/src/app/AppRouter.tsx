import { Route, Routes } from 'react-router-dom';

import { RootRedirect } from '@/app/RootRedirect';
import {
  ActiveUserLayout,
  AppLayout,
  GuestLayout,
  RequiredAuthLayout,
  RoleLayout,
} from '@/layouts';
import { AdminUsersPage } from '@/modules/admin';
import { AiAssistantPage } from '@/modules/ai';
import { LoginPage, OAuthCallbackPage } from '@/modules/auth';
import { DashboardPage, ManagerDashboardPage, ManagerTimeTrackingPage } from '@/modules/dashboard';
import { MyProjectsPage, ProjectDetailsPage } from '@/modules/projects';
import { MyWeeklyTrackerPage } from '@/modules/time-tracker';
import { NotFoundPage } from '@/shared/components/not-found-page';
import { appRoutes } from '@/shared/constants';
import { UserRole } from '@/shared/types/user';

export const AppRouter = () => (
  <Routes>
    <Route element={<GuestLayout />}>
      <Route path={appRoutes.login} element={<LoginPage />} />
    </Route>

    <Route path={appRoutes.authCallback} element={<OAuthCallbackPage />} />

    <Route element={<RequiredAuthLayout />}>
      <Route element={<ActiveUserLayout />}>
        <Route element={<AppLayout />}>
          <Route path={appRoutes.dashboard} element={<DashboardPage />} />
          <Route path={appRoutes.projects.list} element={<MyProjectsPage />} />
          <Route path={appRoutes.projects.detailsPattern} element={<ProjectDetailsPage />} />
          <Route path={appRoutes.timeTracker} element={<MyWeeklyTrackerPage />} />

          <Route element={<RoleLayout allowedRoles={[UserRole.MANAGER, UserRole.ADMIN]} />}>
            <Route path={appRoutes.manager.dashboard} element={<ManagerDashboardPage />} />
            <Route path={appRoutes.manager.timeTracking} element={<ManagerTimeTrackingPage />} />
            <Route path={appRoutes.manager.aiAssistant} element={<AiAssistantPage />} />
          </Route>

          <Route element={<RoleLayout allowedRoles={[UserRole.ADMIN]} />}>
            <Route path={appRoutes.admin.users} element={<AdminUsersPage />} />
          </Route>

          <Route element={<RoleLayout allowedRoles={[UserRole.EMPLOYEE]} />}>
            <Route path={appRoutes.employee.dashboard} element={<DashboardPage />} />
          </Route>
        </Route>
      </Route>
    </Route>

    <Route path={appRoutes.root} element={<RootRedirect />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);
