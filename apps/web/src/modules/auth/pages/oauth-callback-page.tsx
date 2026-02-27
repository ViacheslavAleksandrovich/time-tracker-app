import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { useGitHubCodeExchange } from '@/modules/auth';
import { appRoutes } from '@/shared/constants/routes';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasProcessed = useRef(false);
  const githubMutation = useGitHubCodeExchange();

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processCallback = async () => {
      const error = searchParams.get('error');
      const code = searchParams.get('code');
      const provider = searchParams.get('provider');

      if (error) {
        toast.warning('Authorization cancelled by user');
        navigate(appRoutes.login, { replace: true });
        return;
      }

      if (code && provider) {
        githubMutation.mutate({
          provider: provider.toLowerCase(),
          code,
        });
        return;
      }

      toast.error('Authentication error');
      navigate(appRoutes.login, { replace: true });
    };

    processCallback();
  }, [searchParams, navigate, githubMutation]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="text-muted-foreground size-8 animate-spin" />
        <p className="text-muted-foreground">Processing authentication...</p>
      </div>
    </div>
  );
}
