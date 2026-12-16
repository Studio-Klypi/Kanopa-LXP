import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const textSchema = z.object({
  body: translatedField,
});
export type TextConfigPayload = z.infer<typeof textSchema>;
