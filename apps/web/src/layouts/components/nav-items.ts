import {
  Clock,
  FolderKanban,
  LayoutDashboard,
  MessageSquareText,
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

export const NAV_ITEMS: NavItem[] = [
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
];
