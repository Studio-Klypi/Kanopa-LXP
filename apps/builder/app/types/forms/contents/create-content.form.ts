import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const createContentSchema = z.object({
  title: translatedField,
});
export type CreateContentPayload = z.infer<typeof createContentSchema>;
