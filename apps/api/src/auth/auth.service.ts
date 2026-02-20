import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  PrismaService,
  AuthProvider,
  UserStatus,
  UserWorkFormat,
} from '@time-tracking-app/database';
import * as bcrypt from 'bcrypt';
import axios from 'axios';
import { REFRESH_TOKEN_EXPIRY, BCRYPT_SALT_ROUNDS, AUTH_ERRORS } from './constants/auth.constants';
import { AuthResult, AuthUser, GitHubUser, GitHubEmail, TokenPair } from 'src/auth/types';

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

    this.logger.log(`[${provider.toUpperCase()}] Associated email: ${email}`);

    const currentProvider = AuthProvider[provider.toUpperCase() as keyof typeof AuthProvider];

    let user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      this.logger.log(`[${provider.toUpperCase()}] Creating new user for email: ${email}`);
      user = await this.prisma.user.create({
        data: {
          email,
          realName: name || null,
          avatarUrl: avatarUrl || null,
          authProvider: currentProvider,
          isActive: false,
          status: UserStatus.INACTIVE,
          workFormat: UserWorkFormat.FULL_TIME,
        },
      });
    } else if (!user.authProvider || user.authProvider !== currentProvider) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          authProvider: currentProvider,
          avatarUrl: avatarUrl || user.avatarUrl,
          realName: name || user.realName,
        },
      });
    }

    if (!user.isActive) {
      this.logger.warn(`[${provider.toUpperCase()}] User is not active: ${user.id}`);
      const inactiveUser: AuthUser = {
        id: user.id,
        email: user.email || '',
        name: user.realName || user.username || user.email || 'User',
        provider: currentProvider.toLowerCase(),
        avatarUrl: user.avatarUrl,
        isActive: false,
      };

      const tokens = await this.generateTokens(user.id, user.email || '');
      await this.saveRefreshToken(user.id, tokens.refreshToken);

      return {
        success: true,
        message: AUTH_ERRORS.ACCOUNT_UNDER_MODERATION,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: inactiveUser,
      };
    }

    const tokens = await this.generateTokens(user.id, user.email || '');
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    const responseUser: AuthUser = {
      id: user.id,
      email: user.email || '',
      name: user.realName || user.username || user.email || 'User',
      provider: user.authProvider?.toLowerCase() || currentProvider.toLowerCase(),
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
    };

    this.logger.log(`[${provider.toUpperCase()}] Auth successful for user: ${user.id}`);

    return {
      success: true,
      message: 'OAuth authentication successful',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: responseUser,
    };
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

      let user = await this.prisma.user.findUnique({ where: { email } });

      if (!user) {
        this.logger.log(`[GITHUB] Creating new user for email: ${email}`);
        user = await this.prisma.user.create({
          data: {
            email,
            realName: userData.name || userData.login || null,
            avatarUrl: userData.avatar_url || null,
            authProvider: AuthProvider.GITHUB,
            isActive: false,
            status: UserStatus.INACTIVE,
            workFormat: UserWorkFormat.FULL_TIME,
          },
        });
      } else if (!user.authProvider || user.authProvider !== AuthProvider.GITHUB) {
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: {
            authProvider: AuthProvider.GITHUB,
            avatarUrl: userData.avatar_url || user.avatarUrl,
            realName: userData.name || userData.login || user.realName,
          },
        });
      }

      if (!user.isActive) {
        this.logger.warn(`[GITHUB] User is not active: ${user.id}`);
        const inactiveUser: AuthUser = {
          id: user.id,
          email: user.email || '',
          name: user.realName || user.username || 'User',
          provider: 'github',
          avatarUrl: user.avatarUrl,
          isActive: false,
        };

        const tokens = await this.generateTokens(user.id, user.email || '');
        await this.saveRefreshToken(user.id, tokens.refreshToken);

        return {
          success: true,
          message: AUTH_ERRORS.ACCOUNT_UNDER_MODERATION,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: inactiveUser,
        };
      }

      const tokens = await this.generateTokens(user.id, user.email || '');
      await this.saveRefreshToken(user.id, tokens.refreshToken);

      const responseUser: AuthUser = {
        id: user.id,
        email: user.email || '',
        name: user.realName || user.username || 'User',
        provider: 'github',
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
      };

      this.logger.log(`[GITHUB] Auth successful for user: ${user.id}`);

      return {
        success: true,
        message: 'GitHub authentication successful',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: responseUser,
      };
    } catch (error) {
      this.logger.error('[GITHUB] Error during authentication', error);
      return { success: false, message: AUTH_ERRORS.GITHUB_AUTH_FAILED };
    }
  }

  async refreshTokens(userId: string, incomingRefreshToken: string): Promise<AuthResult> {
    this.logger.log(`[REFRESH] Refreshing tokens for user: ${userId}`);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user || !user.refreshToken) {
      this.logger.warn(`[REFRESH] User not found or no refresh token: ${userId}`);
      return { success: false, message: AUTH_ERRORS.INVALID_REFRESH_TOKEN };
    }

    const isRefreshTokenValid = await bcrypt.compare(incomingRefreshToken, user.refreshToken);

    if (!isRefreshTokenValid) {
      this.logger.warn(`[REFRESH] Invalid refresh token for user: ${userId}`);
      await this.prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });
      return { success: false, message: AUTH_ERRORS.INVALID_REFRESH_TOKEN };
    }

    const tokens = await this.generateTokens(user.id, user.email || '');
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    const responseUser: AuthUser = {
      id: user.id,
      email: user.email || '',
      name: user.realName || user.username || user.email || 'User',
      provider: user.authProvider?.toLowerCase(),
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
    };

    this.logger.log(`[REFRESH] Tokens refreshed for user: ${user.id}`);

    return {
      success: true,
      message: 'Tokens refreshed successfully',
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: responseUser,
    };
  }

  async logout(userId: string): Promise<void> {
    this.logger.log(`[LOGOUT] Invalidating refresh token for user: ${userId}`);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  private async generateTokens(userId: string, email: string): Promise<TokenPair> {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') || 'default-refresh-secret',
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
