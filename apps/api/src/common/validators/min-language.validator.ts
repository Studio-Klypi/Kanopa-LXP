import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Language } from '@prisma/client';

@ValidatorConstraint({ name: 'minLanguages', async: false })
export class MinLanguageConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments) {
    const [min] = args.constraints as [number];

    return (
      typeof value === 'object' &&
      !!value &&
      Object.keys(value).filter(
        (key) =>
          Object.values(Language).some((lang) => lang === key) &&
          typeof value[key] === 'string' &&
          value[key].length > 0,
      ).length >= min
    );
  }

  defaultMessage(args: ValidationArguments) {
    const [min] = args.constraints as [number];
    return `At least ${min} languages should be provided`;
  }
}

export function MinLanguage(
  min?: number,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: MinLanguageConstraint,
      constraints: [min ?? 1],
    });
  };
}
