import { z } from 'zod';
import { requireAltWhenNotDecorative, translatedField } from '~/types/forms/translated-field.schema.ts';

export const imageConfigSchema = z.object({
  assetId: z.string().nullable(),
  alt: translatedField.nullable().optional(),
  caption: translatedField.nullable().optional(),
  decorative: z.boolean(),
}).superRefine(requireAltWhenNotDecorative);
export type ImageConfigPayload = z.infer<typeof imageConfigSchema>;
