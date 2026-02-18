import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { appRoutes } from '@/shared/constants/routes';
import { authApi } from '../api/auth.api';
import { useAuth } from './useAuth';
import type { OAuthTokenPayload, OAuthCallbackResponse } from '../types/auth.types';

export const useOAuthSuccess = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation<OAuthCallbackResponse, Error, OAuthTokenPayload>({
    mutationFn: authApi.sendOAuthToken,
    retry: false,
    onError: error => {
      const message = error.message || 'Authentication error';
      toast.error(message);
    },
    onSuccess: data => {
      if (data.success && data.user) {
        login({
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          provider: data.user.provider,
        });

        toast.success('Authentication successful!');
        navigate(appRoutes.dashboard);
      } else {
        toast.error(data.message || 'Authentication error');
      }
    },
  });
};
