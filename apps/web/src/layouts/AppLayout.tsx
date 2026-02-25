import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, Clock, Users, LogOut } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Separator } from '@ui/separator';
import { appRoutes } from '@/shared/constants/routes';
import { useAuthStore, selectUser } from '@/modules/auth/stores';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { getInitials } from '@/shared/utils/format';
import { hasRole } from '@/shared/utils/role-check';
import { UserRole } from '@/shared/types/user';
import { cn } from '@lib/utils';

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: appRoutes.dashboard,
  },
  {
    label: 'My Projects',
    icon: FolderKanban,
    href: appRoutes.projects.list,
  },
  {
    label: 'Time Tracker',
    icon: Clock,
    href: appRoutes.timeTracker,
  },
  {
    label: 'Manager Dashboard',
    icon: Users,
    href: appRoutes.manager.dashboard,
    roles: [UserRole.MANAGER, UserRole.ADMIN],
  },
];

export const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore(selectUser);
  const { logout } = useAuth();

  const visibleNavItems = NAV_ITEMS.filter(item => !item.roles || hasRole(user, item.roles));

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <button
            onClick={() => navigate(appRoutes.root)}
            className="flex items-center gap-2 w-full text-left hover:opacity-80 transition-opacity"
            aria-label="Go to home"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
              T
            </div>
            <span className="font-semibold text-sm">Time Tracker App</span>
          </button>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleNavItems.map(item => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.href ||
                    location.pathname.startsWith(item.href + '/');

                  return (
                    <SidebarMenuItem key={item.label}>
                      <SidebarMenuButton
                        isActive={isActive}
                        onClick={() => navigate(item.href)}
                        className={cn('cursor-pointer')}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3">
          <Separator className="mb-3" />
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name ?? 'User'} />
              <AvatarFallback className="text-[10px]">
                {getInitials(user?.name ?? null)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{user?.name ?? user?.email ?? 'User'}</p>
              <p className="text-xs text-muted-foreground capitalize truncate">
                {user?.role?.toLowerCase() ?? ''}
              </p>
            </div>
            <button
              onClick={logout}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Log out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};
