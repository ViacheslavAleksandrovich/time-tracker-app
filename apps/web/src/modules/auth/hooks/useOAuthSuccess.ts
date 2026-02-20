import { useMutation } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { type OAuthCallbackResponse, type OAuthTokenPayload, authApi } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { getDashboardByRole } from '@/shared/utils/navigation';
import { intendedUrl } from '@/shared/utils/intended-url';
import type { UserRole } from '@/shared/types/user';

interface LocationState {
  from?: { pathname: string };
}

export const useOAuthSuccess = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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

        const savedUrl = intendedUrl.consume();
        const state = location.state as LocationState | null;
        const redirectTo =
          savedUrl ?? state?.from?.pathname ?? getDashboardByRole(data.user.role as UserRole);
        navigate(redirectTo, { replace: true });
      } else {
        toast.error(data.message || 'Authentication error');
      }
    },
  });
};
