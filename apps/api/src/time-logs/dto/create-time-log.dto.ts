import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { MAX_DESCRIPTION_LENGTH, MAX_HOURS, MIN_HOURS } from '../constants/time-logs.constants';
import { IsPastOrTodayDate } from '../validators/is-past-or-today-date.validator';

export class CreateTimeLogDto {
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
