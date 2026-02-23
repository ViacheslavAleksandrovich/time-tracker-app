import { Loader2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/card';
import { GoogleIcon, GitHubIcon } from '@/shared/assets/icons/oauth-icons';
import { appRoutes } from '@/shared/constants/routes';
import type { OAuthProvider } from '@/modules/auth';
import { useAuth } from '@/modules/auth/hooks/useAuth';
import { useOAuth } from '@/modules/auth/hooks/useOAuth';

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
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(appRoutes.dashboard, { replace: true });
    }
  }, [isAuthenticated, navigate]);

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
