import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { appRoutes } from '@/shared/constants/routes';
import { type OAuthCallbackResponse, type OAuthTokenPayload, authApi } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';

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
      if (data.success && data.user && data.accessToken) {
        login(data.user, data.accessToken);
        toast.success('Authentication successful!');
        navigate(appRoutes.dashboard);
      } else {
        toast.error(data.message || 'Authentication error');
      }
    },
  });
};
