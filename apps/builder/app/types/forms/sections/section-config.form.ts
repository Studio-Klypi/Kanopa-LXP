import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const sectionSchema = z.object({
  title: translatedField.nullable().optional(),
  displayTitle: z.boolean(),
  required: z.boolean(),
});
export type SectionPayload = z.infer<typeof sectionSchema>;
