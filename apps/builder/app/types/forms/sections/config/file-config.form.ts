import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const fileConfigSchema = z.object({
  assetId: z.string().nullable(),
  label: translatedField.nullable().optional(),
  description: translatedField.nullable().optional(),
  allowDownload: z.boolean(),
});
export type FileConfigPayload = z.infer<typeof fileConfigSchema>;
