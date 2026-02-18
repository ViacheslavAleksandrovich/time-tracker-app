import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { appRoutes } from '@/shared/constants/routes';
import { authApi } from '../api/auth.api';
import { useAuth } from './useAuth';
import type { OAuthCallbackResponse } from '../types/auth.types';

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
      if (data.success && data.user) {
        login({
          id: data.user.id,
          email: data.user.email,
          name: data.user.name || data.user.email,
          provider: data.user.provider,
        });

        toast.success(`${variables.provider} authentication successful!`);
        navigate(appRoutes.dashboard, { replace: true });
      } else {
        throw new Error('Invalid response from server');
      }
    },
  });
};
