import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { authApi } from '../api/auth.api';
import { useAuth } from '../hooks/useAuth';

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const hasProcessed = useRef(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processCallback = async () => {
      const error = searchParams.get('error');
      const code = searchParams.get('code');
      const provider = searchParams.get('provider');

      if (error) {
        toast.warning('Authorization cancelled by user');
        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 1000);
        return;
      }

      if (code && provider) {
        try {
          const response = await authApi.sendOAuthCode(provider.toLowerCase(), code);

          if (response.success && response.user) {
            login({
              id: response.user.id,
              email: response.user.email,
              name: response.user.name || response.user.email,
              provider: response.user.provider,
            });

            toast.success(`${provider} authentication successful!`);
            setTimeout(() => {
              navigate('/dashboard', { replace: true });
            }, 1500);
          } else {
            throw new Error('Invalid response from server');
          }
        } catch (err) {
          console.error(`[${provider}] OAuth error:`, err);
          toast.error('Authentication error');
          setTimeout(() => {
            navigate('/login', { replace: true });
          }, 1000);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      toast.error('Authentication error');
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1000);
    };

    processCallback();
  }, [searchParams, navigate, login]);

  if (!isLoading) return null;

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Processing authentication...</p>
      </div>
    </div>
  );
}
