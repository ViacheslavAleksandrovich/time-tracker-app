import type { ConfigService } from '@nestjs/config';

export const ACCESS_TOKEN_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY = '7d';

const DAYS = 7;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;
export const REFRESH_COOKIE_MAX_AGE =
  DAYS * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND;

export const REFRESH_COOKIE_NAME = 'refresh_token';
export const BCRYPT_SALT_ROUNDS = 10;

export const JWT_ENV_KEYS = {
  SECRET: 'JWT_SECRET',
  REFRESH_SECRET: 'JWT_REFRESH_SECRET',
} as const;

export function getRequiredSecret(configService: ConfigService, key: string): string {
  const value = configService.get<string>(key);
  if (!value) {
    throw new Error(`${key} environment variable is required`);
  }
  return value;
}

export const AUTH_ERRORS = {
  EMAIL_REQUIRED: 'Email is required for authentication',
  ACCESS_DENIED: 'Access denied. Contact administrator',
  ACCOUNT_UNDER_MODERATION: 'Your account is under moderation review',
  INVALID_REFRESH_TOKEN: 'Invalid refresh token',
  SESSION_EXPIRED: 'Session expired. Please log in again',
  GITHUB_TOKEN_EXCHANGE_FAILED: 'Failed to exchange code for token',
  GITHUB_EMAIL_REQUIRED: 'Email is required',
  GITHUB_AUTH_FAILED: 'GitHub authentication failed',
  USER_NOT_FOUND: 'User not found',
  NOT_AUTHORIZED: 'NOT_AUTHORIZED',
} as const;
