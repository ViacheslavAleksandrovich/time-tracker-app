import { useLocation, useNavigate } from 'react-router-dom';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { type OAuthCallbackResponse, authApi } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { appRoutes } from '@/shared/constants/routes';
import type { UserRole } from '@/shared/types/user';
import { intendedUrl } from '@/shared/utils/intended-url';
import { getDashboardByRole } from '@/shared/utils/navigation';

interface GitHubCodeExchangePayload {
  provider: string;
  code: string;
}

interface LocationState {
  from?: { pathname: string };
}

export const useGitHubCodeExchange = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation<OAuthCallbackResponse, Error, GitHubCodeExchangePayload>({
    mutationFn: ({ provider, code }) => authApi.sendOAuthCode(provider, code),
    retry: false,
    onError: (error, variables) => {
      console.error(`[${variables.provider}] OAuth error:`, error);
      intendedUrl.clear();
      toast.error('Authentication error');
      navigate(appRoutes.login, { replace: true });
    },
    onSuccess: (data, variables) => {
      if (data.success && data.user && data.accessToken) {
        login(data.user, data.accessToken);
        toast.success(`${variables.provider} authentication successful!`);

        const savedUrl = intendedUrl.consume();
        const state = location.state as LocationState | null;
        const redirectTo =
          savedUrl ?? state?.from?.pathname ?? getDashboardByRole(data.user.role as UserRole);
        navigate(redirectTo, { replace: true });
      } else {
        intendedUrl.clear();
        toast.error(data.message || 'Authentication error');
        navigate(appRoutes.login, { replace: true });
      }
    },
  });
};
