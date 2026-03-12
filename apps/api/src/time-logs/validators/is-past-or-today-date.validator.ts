import {
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
} from 'class-validator';

import { FUTURE_DATE_NOT_ALLOWED } from '../constants/time-logs.constants';

@ValidatorConstraint({ name: 'isPastOrTodayDate', async: false })
export class IsPastOrTodayDateConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string') return false;

    const inputDate = value.slice(0, 10);
    const todayDate = new Date().toISOString().slice(0, 10);

    return inputDate <= todayDate;
  }

  defaultMessage(): string {
    return FUTURE_DATE_NOT_ALLOWED;
  }
}

export function IsPastOrTodayDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPastOrTodayDateConstraint,
    });
  };
}
