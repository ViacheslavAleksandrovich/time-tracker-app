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

import { ThemeToggle } from '@components/theme-toggle';

import { cn } from '@lib/utils';

import type { NavGroup } from '@/layouts/components/nav-items';
import { selectUser } from '@/modules/auth/stores';
import { appRoutes } from '@/shared/constants/routes';
import { getInitials } from '@/shared/utils/format';

export interface AppSidebarProps {
  user: ReturnType<typeof selectUser>;
  visibleNavGroups: NavGroup[];
  onLogout: () => void;
  onNavigate: (href: string) => void;
  collapsible?: 'offcanvas' | 'icon' | 'none';
}

export function AppSidebar({
  user,
  visibleNavGroups,
  onLogout,
  onNavigate,
  collapsible,
}: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, setOpenMobile } = useSidebar();
  const isExpanded = state === 'expanded';

  function handleNavigate(href: string) {
    if (href !== location.pathname) {
      onNavigate(href);
    }
    navigate(href);
    setOpenMobile(false);
  }

  return (
    <Sidebar collapsible={collapsible}>
      <SidebarHeader className="p-4">
        <button
          onClick={() => handleNavigate(appRoutes.root)}
          className="flex w-full items-center gap-2 text-left transition-opacity hover:opacity-80"
          aria-label="Go to home"
        >
          <img src="/logo.svg" />

          {isExpanded && <span className="text-sm font-semibold">Time Tracker App</span>}
        </button>
      </SidebarHeader>

      <SidebarContent>
        {visibleNavGroups.map(group => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(item => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.href ||
                    location.pathname.startsWith(item.href + '/');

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
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3">
        <Separator className="mb-3" />
        <ThemeToggle />
        <Separator className="my-3" />
        <div className={cn('flex items-center', isExpanded ? 'gap-3' : 'flex-col gap-2')}>
          <Avatar size="sm">
            <AvatarImage src={user?.avatarUrl ?? undefined} alt={user?.name ?? 'User'} />
            <AvatarFallback className="text-[10px]">
              {getInitials(user?.name ?? null)}
            </AvatarFallback>
          </Avatar>
          {isExpanded && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name ?? user?.email ?? 'User'}</p>
              <p className="text-muted-foreground truncate text-xs capitalize">
                {user?.role?.toLowerCase() ?? ''}
              </p>
            </div>
          )}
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
