import { useLocation, useNavigate } from 'react-router-dom';

import { LogOut } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';
import { Separator } from '@ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@ui/sidebar';

import { cn } from '@lib/utils';

import type { NavItem } from '@/layouts/components/nav-items';
import { selectUser } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';
import { getInitials } from '@/shared/utils/format';

export interface AppSidebarProps {
  user: ReturnType<typeof selectUser>;
  visibleNavItems: NavItem[];
  onLogout: () => void;
  onNavigate: (href: string) => void;
}

export function AppSidebar({ user, visibleNavItems, onLogout, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { setOpenMobile } = useSidebar();

  function handleNavigate(href: string) {
    if (href !== location.pathname) {
      onNavigate(href);
    }
    navigate(href);
    setOpenMobile(false);
  }

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <button
          onClick={() => handleNavigate(appRoutes.root)}
          className="flex w-full items-center gap-2 text-left transition-opacity hover:opacity-80"
          aria-label="Go to home"
        >
          <div className="bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold">
            T
          </div>
          <span className="text-sm font-semibold">Time Tracker App</span>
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
                  location.pathname === item.href || location.pathname.startsWith(item.href + '/');

                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => handleNavigate(item.href)}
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
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user?.name ?? user?.email ?? 'User'}</p>
            <p className="text-muted-foreground truncate text-xs capitalize">
              {user?.role?.toLowerCase() ?? ''}
            </p>
          </div>
          <button
            onClick={onLogout}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Log out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
