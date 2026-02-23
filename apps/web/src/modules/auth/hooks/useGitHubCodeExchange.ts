import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { appRoutes } from '@/shared/constants/routes';
import { type OAuthCallbackResponse, authApi } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';

interface GitHubCodeExchangePayload {
  provider: string;
  code: string;
}

export const useGitHubCodeExchange = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation<OAuthCallbackResponse, Error, GitHubCodeExchangePayload>({
    mutationFn: ({ provider, code }) => authApi.sendOAuthCode(provider, code),
    retry: false,
    onError: (error, variables) => {
      console.error(`[${variables.provider}] OAuth error:`, error);
      toast.error('Authentication error');
      navigate(appRoutes.login, { replace: true });
    },
    onSuccess: (data, variables) => {
      if (data.success && data.user && data.accessToken) {
        login(data.user, data.accessToken);
        toast.success(`${variables.provider} authentication successful!`);
        navigate(appRoutes.dashboard, { replace: true });
      } else {
        toast.error(data.message || 'Authentication error');
        navigate(appRoutes.login, { replace: true });
      }
    },
  });
};
