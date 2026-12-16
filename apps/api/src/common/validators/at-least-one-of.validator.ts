import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

function hasContent(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.length > 0;
  if (typeof value === 'object')
    return Object.values(value).some(
      (part) => typeof part === 'string' && part.length > 0,
    );
  return true;
}

@ValidatorConstraint({ name: 'atLeastOneOf', async: false })
export class AtLeastOneOfConstraint implements ValidatorConstraintInterface {
  validate(_: unknown, args: ValidationArguments) {
    const [properties] = args.constraints as [string[]];
    const object = args.object as Record<string, unknown>;

    return properties.some((property) => hasContent(object[property]));
  }

  defaultMessage(args: ValidationArguments) {
    const [properties] = args.constraints as [string[]];
    return `At least one of ${properties.join(', ')} must be provided`;
  }
}

export function AtLeastOneOf(
  properties: string[],
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: AtLeastOneOfConstraint,
      constraints: [properties],
    });
  };
}
