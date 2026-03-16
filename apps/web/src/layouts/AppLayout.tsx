import { Outlet } from 'react-router-dom';

import { SidebarInset, SidebarProvider, SidebarTrigger } from '@ui/sidebar';

import { AppSidebar } from '@/layouts/components/AppSidebar';
import { NAV_ITEMS } from '@/layouts/components/nav-items';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { selectUser, useAuthStore } from '@/modules/auth/stores';
import { hasRole } from '@/shared/utils/role-check';

export const AppLayout = () => {
  const user = useAuthStore(selectUser);
  const { logout } = useAuth();

  const visibleNavItems = NAV_ITEMS.filter(item => !item.roles || hasRole(user, item.roles));

  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar user={user} visibleNavItems={visibleNavItems} onLogout={logout} />

      <SidebarInset className="overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
        </header>
        <main className="relative flex flex-1 flex-col overflow-y-auto">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
