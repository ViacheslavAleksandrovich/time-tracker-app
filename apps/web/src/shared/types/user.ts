import type { OAuthProvider } from '@/modules/auth';

export interface User {
  id: string;
  email: string;
  name: string;
  provider?: OAuthProvider;
  avatarUrl?: string | null;
  isActive: boolean;
}
