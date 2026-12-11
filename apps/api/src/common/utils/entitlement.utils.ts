import { Nullable, Optional } from '@kanopa/types';
import type { Prisma } from '@prisma/client';

export function asFeature(value: Prisma.JsonValue | undefined): boolean {
  return value === true;
}

export function asLimit(
  value: Prisma.JsonValue | undefined,
): Optional<Nullable<number>> {
  if (value === null) return null;
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0)
    return value;
  return undefined;
}
