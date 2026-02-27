import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  AuthProvider,
  PrismaService,
  UserStatus,
  UserWorkFormat,
} from '@time-tracking-app/database';
import type { User } from '@time-tracking-app/database';
import axios from 'axios';
import * as bcrypt from 'bcrypt';
import { AuthResult, AuthUser, GitHubEmail, GitHubUser, TokenPair } from 'src/auth/types';

import {
  AUTH_ERRORS,
  BCRYPT_SALT_ROUNDS,
  JWT_ENV_KEYS,
  REFRESH_TOKEN_EXPIRY,
  getRequiredSecret,
} from './constants/auth.constants';

interface OAuthUserData {
  email: string;
  name: string | null;
  avatarUrl: string | null;
  provider: AuthProvider;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async handleOAuthToken(
    provider: string,
    accessToken: string,
    email?: string,
    name?: string,
    avatarUrl?: string
  ): Promise<AuthResult> {
    this.logger.log(`[${provider.toUpperCase()}] Processing OAuth token`);

    if (!email) {
      this.logger.warn(`[${provider.toUpperCase()}] No email provided`);
      return { success: false, message: AUTH_ERRORS.EMAIL_REQUIRED };
    }

    const currentProvider = AuthProvider[provider.toUpperCase() as keyof typeof AuthProvider];

    return this.processAuthenticatedUser({
      email,
      name: name || null,
      avatarUrl: avatarUrl || null,
      provider: currentProvider,
    });
  }

  async handleGitHubCode(code: string): Promise<AuthResult> {
    this.logger.log('[GITHUB] Exchanging code for access token');

    try {
      const tokenResponse = await axios.post<{ access_token?: string; error?: string }>(
        'https://github.com/login/oauth/access_token',
        {
          client_id: this.configService.get<string>('GITHUB_CLIENT_ID'),
          client_secret: this.configService.get<string>('GITHUB_CLIENT_SECRET'),
          code,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      const tokenData = tokenResponse.data;

      if (tokenData.error || !tokenData.access_token) {
        this.logger.error('[GITHUB] Token exchange failed', tokenData.error);
        return { success: false, message: AUTH_ERRORS.GITHUB_TOKEN_EXCHANGE_FAILED };
      }

      const userResponse = await axios.get<GitHubUser>('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      const userData = userResponse.data;

      let email = userData.email;
      if (!email) {
        const emailsResponse = await axios.get<GitHubEmail[]>(
          'https://api.github.com/user/emails',
          {
            headers: {
              Authorization: `Bearer ${tokenData.access_token}`,
              Accept: 'application/vnd.github.v3+json',
            },
          }
        );
        const primaryEmail = emailsResponse.data.find(e => e.primary && e.verified);
        email = primaryEmail?.email || emailsResponse.data[0]?.email || null;
      }

      if (!email) {
        this.logger.error('[GITHUB] No email found for user');
        return { success: false, message: AUTH_ERRORS.GITHUB_EMAIL_REQUIRED };
      }

      this.logger.log(`[GITHUB] User data: ${userData.login}, email: ${email}`);

      return this.processAuthenticatedUser({
        email,
        name: userData.name || userData.login || null,
        avatarUrl: userData.avatar_url || null,
        provider: AuthProvider.GITHUB,
      });
    } catch (error) {
      this.logger.error('[GITHUB] Error during authentication', error);
      return { success: false, message: AUTH_ERRORS.GITHUB_AUTH_FAILED };
    }
  }

  async refreshTokens(userId: string): Promise<AuthResult> {
    this.logger.log(`[REFRESH] Refreshing tokens for user: ${userId}`);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      this.logger.warn(`[REFRESH] User not found: ${userId}`);
      return { success: false, message: AUTH_ERRORS.INVALID_REFRESH_TOKEN };
    }

    const tokens = await this.generateTokens(user.id, user.email || '');
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    this.logger.log(`[REFRESH] Tokens refreshed for user: ${user.id}`);

    return {
      success: true,
      message: 'Tokens refreshed successfully',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.buildAuthUser(user),
    };
  }

  async logout(userId: string): Promise<void> {
    this.logger.log(`[LOGOUT] Invalidating refresh token for user: ${userId}`);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  private async processAuthenticatedUser(userData: OAuthUserData): Promise<AuthResult> {
    const { email, name, avatarUrl, provider } = userData;
    const providerName = provider.toLowerCase();

    let user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      this.logger.log(`[${providerName.toUpperCase()}] Creating new user for email: ${email}`);
      user = await this.prisma.user.create({
        data: {
          email,
          realName: name,
          avatarUrl,
          authProvider: provider,
          isActive: false,
          status: UserStatus.INACTIVE,
          workFormat: UserWorkFormat.FULL_TIME,
        },
      });
    } else if (!user.authProvider || user.authProvider !== provider) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          authProvider: provider,
          avatarUrl: avatarUrl || user.avatarUrl,
          realName: name || user.realName,
        },
      });
    }

    const tokens = await this.generateTokens(user.id, user.email || '');
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    const message = user.isActive
      ? 'OAuth authentication successful'
      : AUTH_ERRORS.ACCOUNT_UNDER_MODERATION;

    this.logger.log(
      `[${providerName.toUpperCase()}] Auth ${user.isActive ? 'successful' : 'under moderation'} for user: ${user.id}`
    );

    return {
      success: true,
      message,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.buildAuthUser(user),
    };
  }

  private buildAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      email: user.email || '',
      name: user.realName || user.username || user.email || 'User',
      provider: user.authProvider?.toLowerCase(),
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      role: user.role,
    };
  }

  private async generateTokens(userId: string, email: string): Promise<TokenPair> {
    const payload = { sub: userId, email };

    const refreshSecret = getRequiredSecret(this.configService, JWT_ENV_KEYS.REFRESH_SECRET);

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        secret: refreshSecret,
        expiresIn: REFRESH_TOKEN_EXPIRY,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, BCRYPT_SALT_ROUNDS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: hashedRefreshToken },
    });
  }
}
