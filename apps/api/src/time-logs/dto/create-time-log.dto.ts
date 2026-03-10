import { Transform } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsNumber, IsString, IsUUID, Max, Min } from 'class-validator';

import { MAX_HOURS, MIN_HOURS } from '../constants/time-logs.constants';

export class CreateTimeLogDto {
  @IsUUID()
  projectId: string;

  @IsDateString()
  date: string;

  @Transform(({ value }) => Number(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(MIN_HOURS, { message: `hours must be at least ${MIN_HOURS}` })
  @Max(MAX_HOURS, { message: `hours must not exceed ${MAX_HOURS}` })
  hours: number;

  @Transform(({ value }) => value?.trim())
  @IsString()
  @IsNotEmpty({ message: 'description must not be empty' })
  description: string;
}
