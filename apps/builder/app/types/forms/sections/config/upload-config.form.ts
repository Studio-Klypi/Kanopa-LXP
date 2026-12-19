import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const uploadConfigSchema = z.object({
  instructions: translatedField.nullable().optional(),
});
export type UploadConfigPayload = z.infer<typeof uploadConfigSchema>;
