import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { AUTH_ERRORS } from '../constants/auth.constants';

@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {
  handleRequest<TUser>(err: Error | null, user: TUser): TUser {
    if (err || !user) {
      throw new UnauthorizedException({
        message: AUTH_ERRORS.NOT_AUTHORIZED,
        statusCode: 401,
      });
    }
    return user;
  }
}
