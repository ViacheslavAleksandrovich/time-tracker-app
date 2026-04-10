import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { SidebarInset, SidebarProvider, SidebarTrigger } from '@ui/sidebar';

import { AppSidebar } from '@/layouts/components/AppSidebar';
import { NAV_GROUPS } from '@/layouts/components/nav-items';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { selectUser, useAuthStore } from '@/modules/auth/stores';
import { useIsTablet } from '@/shared/hooks/use-tablet';
import { hasRole } from '@/shared/utils/role-check';

export const AppLayout = () => {
  const user = useAuthStore(selectUser);
  const { logout } = useAuth();
  const location = useLocation();
  const isTablet = useIsTablet();
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setNavigatingTo(null);
  }

  const isNavigating = navigatingTo !== null && navigatingTo !== location.pathname;

  const visibleNavGroups = NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.filter(item => !item.roles || hasRole(user, item.roles)),
  })).filter(group => group.items.length > 0);

  function handleNavigate(href: string) {
    if (href !== location.pathname) {
      setNavigatingTo(href);
    }
  }

  return (
    <SidebarProvider defaultOpen={!isTablet} className="h-svh overflow-hidden">
      <AppSidebar
        user={user}
        visibleNavGroups={visibleNavGroups}
        onLogout={logout}
        onNavigate={handleNavigate}
        collapsible="icon"
      />

      <SidebarInset className="overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
        </header>
        <main className="relative flex flex-1 flex-col overflow-y-auto">
          {isNavigating && (
            <div className="bg-background/60 absolute inset-0 z-10 flex items-start justify-center pt-24 backdrop-blur-[1px]" />
          )}
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
