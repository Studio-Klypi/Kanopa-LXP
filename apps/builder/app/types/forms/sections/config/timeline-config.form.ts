import { TimelineOrientation } from '@kanopa/types';
import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const timelineSchema = z.object({
  orientation: z.enum(TimelineOrientation),
  items: z.array(
    z.object({
      lineageId: z.string().nullable(),
      label: translatedField,
      title: translatedField,
      body: translatedField.nullable().optional(),
      assetId: z.string().nullable(),
      imageAlt: translatedField.nullable().optional(),
    }),
  ),
});
export type TimelineConfigPayload = z.infer<typeof timelineSchema>;
