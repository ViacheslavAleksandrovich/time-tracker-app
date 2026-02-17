import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum OAuthProviderEnum {
  GOOGLE = 'google',
  GITHUB = 'github',
}

export class OAuthCallbackDto {
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  avatarUrl?: string;
}

export class OAuthCodeDto {
  @IsString()
  @IsNotEmpty()
  code: string;
}
