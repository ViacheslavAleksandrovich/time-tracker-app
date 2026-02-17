import { useCallback, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { authApi } from '../api/auth.api';
import { useAuth } from './useAuth';
import type { OAuthProvider } from '../types/auth.types';

interface UseOAuthReturn {
  loginWithGoogle: () => void;
  loginWithGitHub: () => void;
  isLoading: boolean;
  activeProvider: OAuthProvider | null;
}

export function useOAuth(): UseOAuthReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleOAuthSuccess = useCallback(
    async (
      provider: OAuthProvider,
      token: string,
      email?: string,
      name?: string,
      avatarUrl?: string
    ) => {
      try {
        setIsLoading(true);
        setActiveProvider(provider);

        const response = await authApi.sendOAuthToken({
          provider,
          token,
          email,
          name,
          avatarUrl,
        });

        if (response.success && response.user) {
          login({
            id: response.user.id,
            email: response.user.email,
            name: response.user.name,
            provider: response.user.provider,
          });

          toast.success('Authentication successful!');
          navigate('/dashboard');
        } else {
          toast.error(response.message || 'Authentication error');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Authentication error';
        toast.error(message);
      } finally {
        setIsLoading(false);
        setActiveProvider(null);
      }
    },
    [login, navigate]
  );

  const handleOAuthError = useCallback((provider: OAuthProvider) => {
    toast.warning('Authorization cancelled by user');
    setIsLoading(false);
    setActiveProvider(null);
    console.log(`[OAuth] ${provider} authorization was cancelled by user`);
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async tokenResponse => {
      try {
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        const userInfo = await userInfoResponse.json();

        handleOAuthSuccess(
          'google',
          tokenResponse.access_token,
          userInfo.email,
          userInfo.name,
          userInfo.picture
        );
      } catch (error) {
        console.error('[Google OAuth] Failed to fetch user info:', error);
        toast.error('Failed to get Google user info');
        handleOAuthError('google');
      }
    },
    onError: () => {
      handleOAuthError('google');
    },
    flow: 'implicit',
  });

  const loginWithGoogle = useCallback(() => {
    setIsLoading(true);
    setActiveProvider('google');
    googleLogin();
  }, [googleLogin]);

  const loginWithGitHub = useCallback(() => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    if (!clientId) {
      toast.error('GitHub OAuth is not configured');
      return;
    }

    setIsLoading(true);
    setActiveProvider('github');

    const redirectUri = `${import.meta.env.VITE_PUBLIC_API_URL}/auth/github/callback`;
    const scope = 'read:user user:email';
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`;

    window.location.href = githubAuthUrl;
  }, []);

  return {
    loginWithGoogle,
    loginWithGitHub,
    isLoading,
    activeProvider,
  };
}
