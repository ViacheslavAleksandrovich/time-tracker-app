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
import type { Response, Request } from 'express';

const DAYS = 2;
const HOURS = 24;
const MINUTES = 60;
const SECONDS = 60;
const MILISECONDS = 1000;
const JWT_COOKIE_MAX_AGE = DAYS * HOURS * MINUTES * SECONDS * MILISECONDS;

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
    this.logger.log(`Token received: ${dto.token.substring(0, 20)}...`);

    if (dto.email) {
      this.logger.log(`Email: ${dto.email}`);
    }

    if (dto.name) {
      this.logger.log(`Name: ${dto.name}`);
    }

    const result = await this.authService.handleOAuthToken(
      provider,
      dto.token,
      dto.email,
      dto.name,
      dto.avatarUrl
    );

    if (result.success && result.token) {
      res.cookie('access_token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: JWT_COOKIE_MAX_AGE,
      });
    }

    return result;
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

    const result = await this.authService.handleOAuthToken('github', query.code);
    this.logger.log(`GitHub auth result: ${JSON.stringify(result)}`);

    res.redirect(`${frontendUrl}/auth/callback?code=${query.code}&provider=GitHub`);
  }

  @Post('github/exchange')
  async exchangeGitHubCode(@Body() dto: OAuthCodeDto, @Res({ passthrough: true }) res: Response) {
    this.logger.log(`[GITHUB] Exchanging code for token`);
    const result = await this.authService.handleGitHubCode(dto.code);

    if (result.success && result.token) {
      res.cookie('access_token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: JWT_COOKIE_MAX_AGE,
      });
    }

    return result;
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

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }
}
