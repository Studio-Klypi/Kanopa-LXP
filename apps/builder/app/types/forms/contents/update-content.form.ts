import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const updateContentSchema = z.object({
  title: translatedField,
  required: z.boolean().optional(),
});
export type UpdateContentPayload = z.infer<typeof updateContentSchema>;
