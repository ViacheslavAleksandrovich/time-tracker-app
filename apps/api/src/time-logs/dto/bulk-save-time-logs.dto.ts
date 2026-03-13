import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import { MAX_DESCRIPTION_LENGTH, MAX_HOURS, MIN_HOURS } from '../constants/time-logs.constants';
import { IsPastOrTodayDate } from '../validators/is-past-or-today-date.validator';

export class BulkCreateItemDto {
  @IsUUID()
  projectId: string;

  @IsDateString()
  @IsPastOrTodayDate()
  date: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(MIN_HOURS, { message: `hours must be at least ${MIN_HOURS}` })
  @Max(MAX_HOURS, { message: `hours must not exceed ${MAX_HOURS}` })
  hours: number;

  @Transform(({ value }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'description must not be empty' })
  @MaxLength(MAX_DESCRIPTION_LENGTH, {
    message: `description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`,
  })
  description: string;
}

export class BulkUpdateItemDto {
  @IsUUID()
  id: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @Min(MIN_HOURS, { message: `hours must be at least ${MIN_HOURS}` })
  @Max(MAX_HOURS, { message: `hours must not exceed ${MAX_HOURS}` })
  hours: number;

  @Transform(({ value }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'description must not be empty' })
  @MaxLength(MAX_DESCRIPTION_LENGTH, {
    message: `description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`,
  })
  description: string;
}

export class BulkDeleteItemDto {
  @IsUUID()
  id: string;
}

export class BulkSaveTimeLogsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkCreateItemDto)
  create: BulkCreateItemDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateItemDto)
  update: BulkUpdateItemDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkDeleteItemDto)
  delete: BulkDeleteItemDto[];
}
