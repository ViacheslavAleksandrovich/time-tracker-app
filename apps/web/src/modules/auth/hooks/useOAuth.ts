import { useCallback, useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { apiEndpoints } from '@/shared/constants/api';
import { useOAuthSuccess } from './useOAuthSuccess';
import type { OAuthProvider } from '../types/auth.types';

interface UseOAuthReturn {
  loginWithGoogle: () => void;
  loginWithGitHub: () => void;
  isLoading: boolean;
  activeProvider: OAuthProvider | null;
}

export function useOAuth(): UseOAuthReturn {
  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(null);
  const oauthMutation = useOAuthSuccess();

  const handleOAuthError = useCallback((provider: OAuthProvider) => {
    toast.warning('Authorization cancelled by user');
    setActiveProvider(null);
    console.log(`[OAuth] ${provider} authorization was cancelled by user`);
  }, []);

  const googleLogin = useGoogleLogin({
    onSuccess: async tokenResponse => {
      try {
        setActiveProvider('google');

        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        const userInfo = await userInfoResponse.json();

        oauthMutation.mutate({
          provider: 'google',
          token: tokenResponse.access_token,
          email: userInfo.email,
          name: userInfo.name,
          avatarUrl: userInfo.picture,
        });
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
    setActiveProvider('google');
    googleLogin();
  }, [googleLogin]);

  const loginWithGitHub = useCallback(() => {
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    if (!clientId) {
      toast.error('GitHub OAuth is not configured');
      return;
    }

    setActiveProvider('github');

    const redirectUri = apiEndpoints.auth.githubCallback;
    const scope = 'read:user user:email';
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}`;

    window.location.href = githubAuthUrl;
  }, []);

  return {
    loginWithGoogle,
    loginWithGitHub,
    isLoading: oauthMutation.isPending,
    activeProvider,
  };
}
