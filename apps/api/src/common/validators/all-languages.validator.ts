import {
  registerDecorator,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidatorOptions,
} from 'class-validator';
import { Language } from '@prisma/client';

@ValidatorConstraint({ name: 'allLanguages', async: false })
export class AllLanguagesConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    return (
      typeof value === 'object' &&
      !!value &&
      Object.keys(value).every(
        (key) =>
          Object.values(Language).some((lang) => lang === key) &&
          typeof value[key] === 'string' &&
          value[key].length > 0,
      )
    );
  }

  defaultMessage() {
    return 'All languages must be provided';
  }
}

export function AllLanguages(validationOptions?: ValidatorOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: AllLanguagesConstraint,
    });
  };
}
