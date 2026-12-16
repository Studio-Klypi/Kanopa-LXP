import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const carouselConfigSchema = z.object({
  loop: z.boolean(),
  slides: z.array(
    z.object({
      lineageId: z.string().nullable(),
      alt: translatedField.nullable().optional(),
      decorative: z.boolean(),
      title: translatedField.nullable().optional(),
      body: translatedField.nullable().optional(),
    }),
  ),
});
export type CarouselConfigPayload = z.infer<typeof carouselConfigSchema>;
