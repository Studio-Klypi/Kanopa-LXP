import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Language } from '@prisma/client';

@ValidatorConstraint({ name: 'isTranslation', async: false })
export class IsTranslationValidator implements ValidatorConstraintInterface {
  validate(value: unknown) {
    const keys = value ? Object.keys(value) : [];

    return (
      typeof value === 'object' &&
      !!value &&
      keys.length > 0 &&
      keys.every(
        (key) =>
          Object.values(Language).some((lang) => lang === key) &&
          (typeof value[key] === 'string' ||
            value[key] === null ||
            value[key] === undefined),
      )
    );
  }

  defaultMessage() {
    return 'Data provided is not a valid translation';
  }
}

export function IsTranslation(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsTranslationValidator,
    });
  };
}
