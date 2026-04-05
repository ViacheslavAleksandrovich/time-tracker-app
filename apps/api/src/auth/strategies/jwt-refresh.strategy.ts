import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { PrismaService } from '@time-tracking-app/database';
import * as bcrypt from 'bcryptjs';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';

import {
  AUTH_ERRORS,
  JWT_ENV_KEYS,
  REFRESH_COOKIE_NAME,
  getRequiredSecret,
} from '../constants/auth.constants';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  private readonly logger = new Logger(JwtRefreshStrategy.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          return request?.cookies?.[REFRESH_COOKIE_NAME];
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: getRequiredSecret(configService, JWT_ENV_KEYS.REFRESH_SECRET),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    this.logger.log(`[JWT-REFRESH] Validating refresh token for user: ${payload.sub}`);

    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!refreshToken) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }

    const isTokenValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isTokenValid) {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_REFRESH_TOKEN);
    }

    return {
      id: user.id,
      email: user.email,
      refreshToken,
    };
  }
}
