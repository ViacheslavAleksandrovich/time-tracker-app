import {
  Controller,
  Post,
  Body,
  Param,
  Logger,
  Get,
  Query,
  Res,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { OAuthCallbackDto, OAuthCodeDto, OAuthProviderEnum } from './dto/oauth-callback.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { REFRESH_COOKIE_NAME, REFRESH_COOKIE_MAX_AGE } from './constants/auth.constants';
import type { Response, Request } from 'express';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post(':provider/callback')
  async handleOAuthCallback(
    @Param('provider') provider: OAuthProviderEnum,
    @Body() dto: OAuthCallbackDto,
    @Res({ passthrough: true }) res: Response
  ) {
    this.logger.log(`Received OAuth callback from provider: ${provider}`);

    const result = await this.authService.handleOAuthToken(
      provider,
      dto.token,
      dto.email,
      dto.name,
      dto.avatarUrl
    );

    if (result.success && result.refreshToken) {
      this.setRefreshTokenCookie(res, result.refreshToken);
    }

    return {
      success: result.success,
      message: result.message,
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Get('github/callback')
  async handleGitHubCallback(
    @Query() query: OAuthCodeDto & { error?: string },
    @Res() res: Response
  ) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    if (query.error) {
      this.logger.warn(`GitHub OAuth error: ${query.error}`);
      res.redirect(`${frontendUrl}/auth/callback?error=${query.error}&provider=GitHub`);
      return;
    }

    this.logger.log(`Received GitHub OAuth code: ${query.code.substring(0, 10)}...`);
    res.redirect(`${frontendUrl}/auth/callback?code=${query.code}&provider=GitHub`);
  }

  @Post('github/exchange')
  async exchangeGitHubCode(@Body() dto: OAuthCodeDto, @Res({ passthrough: true }) res: Response) {
    this.logger.log('[GITHUB] Exchanging code for token');
    const result = await this.authService.handleGitHubCode(dto.code);

    if (result.success && result.refreshToken) {
      this.setRefreshTokenCookie(res, result.refreshToken);
    }

    return {
      success: result.success,
      message: result.message,
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @UseGuards(JwtRefreshGuard)
  @Get('refresh')
  async refreshTokens(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = req.user!.id;
    const refreshToken = req.user!.refreshToken!;

    this.logger.log(`[REFRESH] Refreshing tokens for user: ${userId}`);

    const result = await this.authService.refreshTokens(userId, refreshToken);

    if (result.success && result.refreshToken) {
      this.setRefreshTokenCookie(res, result.refreshToken);
    } else {
      this.clearRefreshTokenCookie(res);
    }

    return {
      success: result.success,
      message: result.message,
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getCurrentUser(@Req() req: Request) {
    this.logger.log(`[/auth/me] User from JWT: ${JSON.stringify(req.user)}`);
    return {
      success: true,
      user: req.user,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const userId = (req.user as { id: string }).id;
    await this.authService.logout(userId);
    this.clearRefreshTokenCookie(res);

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  private setRefreshTokenCookie(res: Response, refreshToken: string): void {
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_COOKIE_MAX_AGE,
      path: '/',
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
  }
}
