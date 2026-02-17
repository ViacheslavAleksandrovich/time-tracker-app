import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService, AuthProvider } from '@time-tracking-app/database';
import axios from 'axios';

interface GitHubUser {
  id: number;
  login: string;
  email: string | null;
  name: string | null;
  avatar_url: string;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async handleOAuthToken(
    provider: string,
    accessToken: string,
    email?: string,
    name?: string,
    avatarUrl?: string
  ) {
    this.logger.log(`[${provider.toUpperCase()}] Processing OAuth token`);
    this.logger.log(
      `[${provider.toUpperCase()}] Token (first 20 chars): ${accessToken.substring(0, 20)}...`
    );

    if (!email) {
      this.logger.warn(`[${provider.toUpperCase()}] No email provided`);
      return {
        success: false,
        message: 'Email is required for authentication',
      };
    }

    this.logger.log(`[${provider.toUpperCase()}] Associated email: ${email}`);
    if (name) {
      this.logger.log(`[${provider.toUpperCase()}] Name: ${name}`);
    }

    let user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      this.logger.log(`[${provider.toUpperCase()}] Existing user found: ${user.id}`);

      const currentProvider = AuthProvider[provider.toUpperCase() as keyof typeof AuthProvider];

      if (!user.authProvider || user.authProvider !== currentProvider) {
        this.logger.log(
          `[${provider.toUpperCase()}] Updating user auth provider from ${user.authProvider} to ${currentProvider}`
        );
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: {
            authProvider: currentProvider,
            avatarUrl: avatarUrl || user.avatarUrl,
            realName: name || user.realName,
          },
        });
      }
    } else {
      this.logger.log(`[${provider.toUpperCase()}] Creating new user with email: ${email}`);
      user = await this.prisma.user.create({
        data: {
          email,
          realName: name,
          avatarUrl,
          status: 'ACTIVE',
          workFormat: 'FULL_TIME',
          authProvider: AuthProvider[provider.toUpperCase() as keyof typeof AuthProvider],
        },
      });
      this.logger.log(`[${provider.toUpperCase()}] New user created: ${user.id}`);
    }

    const token = this.generateJwtToken(user.id, user.email || '');

    const responseUser = {
      id: user.id,
      email: user.email || '',
      name: user.realName || user.username || user.email || 'User',
      provider: user.authProvider?.toLowerCase(),
    };

    this.logger.log(`[${provider.toUpperCase()}] Returning user: ${JSON.stringify(responseUser)}`);

    return {
      success: true,
      message: `OAuth authentication successful`,
      token,
      user: responseUser,
    };
  }

  async handleGitHubCode(code: string) {
    this.logger.log('[GITHUB] Exchanging code for access token');

    try {
      const tokenResponse = await axios.post<{ access_token?: string; error?: string }>(
        'https://github.com/login/oauth/access_token',
        {
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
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
        return { success: false, message: 'Failed to exchange code for token' };
      }

      this.logger.log('[GITHUB] Access token received');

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
        const emails = emailsResponse.data;
        const primaryEmail = emails.find(e => e.primary && e.verified);
        email = primaryEmail?.email || emails[0]?.email || null;
      }

      if (!email) {
        this.logger.error('[GITHUB] No email found for user');
        return { success: false, message: 'Email is required' };
      }

      this.logger.log(`[GITHUB] User data: ${userData.login}, email: ${email}`);

      let user = await this.prisma.user.findUnique({ where: { email } });

      if (user) {
        this.logger.log(`[GITHUB] Existing user found: ${user.id}`);

        if (!user.authProvider || user.authProvider !== AuthProvider.GITHUB) {
          this.logger.log(
            `[GITHUB] Updating user auth provider from ${user.authProvider} to ${AuthProvider.GITHUB}`
          );
          user = await this.prisma.user.update({
            where: { id: user.id },
            data: {
              authProvider: AuthProvider.GITHUB,
              avatarUrl: userData.avatar_url || user.avatarUrl,
              realName: userData.name || userData.login || user.realName,
            },
          });
        }
      } else {
        this.logger.log(`[GITHUB] Creating new user: ${email}`);
        user = await this.prisma.user.create({
          data: {
            email,
            realName: userData.name || userData.login,
            avatarUrl: userData.avatar_url,
            status: 'ACTIVE',
            workFormat: 'FULL_TIME',
            authProvider: AuthProvider.GITHUB,
          },
        });
      }

      const token = this.generateJwtToken(user.id, user.email || '');

      const responseUser = {
        id: user.id,
        email: user.email || '',
        name: user.realName || user.username || 'User',
        provider: user.authProvider?.toLowerCase(),
      };

      this.logger.log(`[GITHUB] Returning user: ${JSON.stringify(responseUser)}`);

      return {
        success: true,
        message: 'GitHub authentication successful',
        token,
        user: responseUser,
      };
    } catch (error) {
      this.logger.error('[GITHUB] Error during authentication', error);
      return { success: false, message: 'GitHub authentication failed' };
    }
  }

  private generateJwtToken(userId: string, email: string): string {
    return this.jwtService.sign({
      sub: userId,
      email,
    });
  }
}
