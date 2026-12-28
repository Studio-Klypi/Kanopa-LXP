import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const updateStageSchema = z.object({
  title: translatedField,
  description: translatedField,
});
export type UpdateStagePayload = z.infer<typeof updateStageSchema>;
