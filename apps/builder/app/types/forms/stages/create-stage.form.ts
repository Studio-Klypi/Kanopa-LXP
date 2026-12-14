import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const createStageSchema = z.object({
  title: translatedField,
});
export type CreateStagePayload = z.infer<typeof createStageSchema>;
