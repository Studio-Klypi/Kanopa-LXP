import { z } from 'zod';
import { Language } from '@kanopa/types';

export const translatedField = z.record(
  z.enum(Language),
  z.string().nullable().optional(),
);
