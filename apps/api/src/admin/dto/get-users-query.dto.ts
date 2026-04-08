import { AuthProvider, UserRole, UserStatus, UserWorkFormat } from '@time-tracking-app/database';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export enum UserSortField {
  IS_ACTIVE = 'isActive',
  REAL_NAME = 'realName',
  EMAIL = 'email',
  ROLE = 'role',
  STATUS = 'status',
  WORK_FORMAT = 'workFormat',
  CREATED_AT = 'createdAt',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

const PAGE_MIN = 1;
const PAGE_SIZE_MIN = 1;
const PAGE_SIZE_MAX = 100;
const PAGE_SIZE_DEFAULT = 20;

export class GetUsersQueryDto {
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  search?: string;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  name?: string;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  username?: string;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  discordId?: string;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  email?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @IsEnum(UserWorkFormat)
  workFormat?: UserWorkFormat;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(AuthProvider)
  authProvider?: AuthProvider;

  @IsOptional()
  @IsEnum(UserSortField)
  sortBy?: UserSortField = UserSortField.IS_ACTIVE;

  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.ASC;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(PAGE_MIN)
  page?: number = PAGE_MIN;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(PAGE_SIZE_MIN)
  @Max(PAGE_SIZE_MAX)
  pageSize?: number = PAGE_SIZE_DEFAULT;
}
