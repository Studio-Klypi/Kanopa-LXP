import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isForbiddenAlias } from '@kanopa/types';

@ValidatorConstraint({ name: 'isNotForbiddenAlias', async: false })
export class IsNotForbiddenAliasConstraint
  implements ValidatorConstraintInterface
{
  validate(value: unknown) {
    return typeof value === 'string' && !isForbiddenAlias(value);
  }

  defaultMessage() {
    return 'This alias is reserved and cannot be used';
  }
}

export function IsNotForbiddenAlias(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsNotForbiddenAliasConstraint,
    });
  };
}
