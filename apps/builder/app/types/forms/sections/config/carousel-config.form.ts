import { z } from 'zod';
import { requireAltWhenNotDecorative, translatedField } from '~/types/forms/translated-field.schema.ts';

export const carouselConfigSchema = z.object({
  loop: z.boolean(),
  slides: z.array(
    z.object({
      lineageId: z.string().nullable(),
      assetId: z.string().nullable(),
      alt: translatedField.nullable().optional(),
      decorative: z.boolean(),
      title: translatedField.nullable().optional(),
      body: translatedField.nullable().optional(),
    }).superRefine(requireAltWhenNotDecorative),
  ),
});
export type CarouselConfigPayload = z.infer<typeof carouselConfigSchema>;
