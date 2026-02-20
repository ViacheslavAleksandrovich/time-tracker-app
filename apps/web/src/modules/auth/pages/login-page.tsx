import { Loader2 } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { GoogleIcon, GitHubIcon } from '@/shared/assets/icons/oauth-icons';
import type { OAuthProvider } from '@/modules/auth';
import { useOAuth } from '@/modules/auth/hooks/useOAuth';
import { useAuthStore, selectIsAuthenticated, selectUser } from '@/modules/auth/stores';
import { getDashboardByRole } from '@/shared/utils/navigation';

const oauthProviders = [
  {
    id: 'google' as OAuthProvider,
    label: 'Sign in with Google',
    icon: GoogleIcon,
  },
  {
    id: 'github' as OAuthProvider,
    label: 'Sign in with GitHub',
    icon: GitHubIcon,
  },
] as const;

export function LoginPage() {
  const { loginWithGoogle, loginWithGitHub, isLoading, activeProvider } = useOAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const user = useAuthStore(selectUser);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardByRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const sessionExpired = searchParams.get('session_expired');
    if (sessionExpired === 'true') {
      toast.error('Session expired. Please log in again');
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loginHandlers: Record<OAuthProvider, () => void> = {
    google: loginWithGoogle,
    github: loginWithGitHub,
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex w-full max-w-md flex-col items-center gap-8 px-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold">Time-Tracker App</span>
        </div>

        <Card className="w-full">
          <CardHeader className="items-center text-center">
            <CardTitle className="text-2xl font-bold">Login</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {oauthProviders.map(provider => {
              const Icon = provider.icon;
              const isActive = activeProvider === provider.id;
              const isDisabled = isLoading;

              return (
                <Button
                  key={provider.id}
                  variant="outline"
                  size="lg"
                  className="h-11 w-full gap-3 text-sm font-normal"
                  onClick={loginHandlers[provider.id]}
                  disabled={isDisabled}
                >
                  {isActive ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <Icon className="size-5" />
                  )}
                  {provider.label}
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
