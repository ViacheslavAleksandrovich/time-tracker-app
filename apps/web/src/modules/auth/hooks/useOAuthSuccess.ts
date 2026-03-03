import { useLocation, useNavigate } from 'react-router-dom';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { type OAuthCallbackResponse, type OAuthTokenPayload, authApi } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import type { UserRole } from '@/shared/types/user';
import { intendedUrl } from '@/shared/utils/intended-url';
import { getDashboardByRole } from '@/shared/utils/navigation';

interface LocationState {
  from?: { pathname: string };
}

export const useOAuthSuccess = (onSettled?: () => void) => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation<OAuthCallbackResponse, Error, OAuthTokenPayload>({
    mutationFn: authApi.sendOAuthToken,
    retry: false,
    onError: error => {
      const message = error.message || 'Authentication error';
      toast.error(message);
      onSettled?.();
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
        onSettled?.();
      }
    },
  });
};
