import {
  Clock,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
  Timer,
  Users,
} from 'lucide-react';

import { appRoutes } from '@/shared/constants/routes';
import { UserRole } from '@/shared/types/user';

export interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
  roles?: UserRole[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Global',
    items: [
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
        label: 'My Weekly Tracker',
        icon: Clock,
        href: appRoutes.timeTracker,
      },
    ],
  },
  {
    label: 'Management',
    items: [
      {
        label: 'Manager Dashboard',
        icon: Users,
        href: appRoutes.manager.dashboard,
        roles: [UserRole.MANAGER, UserRole.ADMIN],
      },
      {
        label: 'Employee Time Tracking',
        icon: Timer,
        href: appRoutes.manager.timeTracking,
        roles: [UserRole.MANAGER, UserRole.ADMIN],
      },
      {
        label: 'AI Assistant',
        icon: MessageSquareText,
        href: appRoutes.manager.aiAssistant,
        roles: [UserRole.MANAGER, UserRole.ADMIN],
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        label: 'User Management',
        icon: ShieldCheck,
        href: appRoutes.admin.users,
        roles: [UserRole.ADMIN],
      },
    ],
  },
];
