import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { PrismaService } from '@time-tracking-app/database';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AUTH_ERRORS, JWT_ENV_KEYS, getRequiredSecret } from '../constants/auth.constants';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  private readonly logger = new Logger(JwtAccessStrategy.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getRequiredSecret(configService, JWT_ENV_KEYS.SECRET),
    });
  }

  async validate(payload: JwtPayload) {
    this.logger.log(`[JWT-ACCESS] Validating token for user: ${payload.sub}`);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException(AUTH_ERRORS.USER_NOT_FOUND);
    }

    if (!user.isActive) {
      throw new UnauthorizedException(AUTH_ERRORS.ACCOUNT_UNDER_MODERATION);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.realName || user.username || user.email || 'Unknown',
      provider: user.authProvider?.toLowerCase(),
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      role: user.role,
    };
  }
}
