import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

import { MAX_HOURS, MIN_HOURS } from '../constants/time-logs.constants';

export class UpdateTimeLogDto {
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(MIN_HOURS, { message: `hours must be at least ${MIN_HOURS}` })
  @Max(MAX_HOURS, { message: `hours must not exceed ${MAX_HOURS}` })
  hours?: number;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'description must not be empty' })
  description?: string;
}
