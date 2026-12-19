import { z } from 'zod';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

export const tasklistConfigForm = z.object({
  tasks: z.array(
    z.object({
      lineageId: z.string().optional(),
      label: translatedField,
      description: translatedField.nullable().optional(),
      required: z.boolean(),
    }),
  ),
});
export type TaskListConfigPayload = z.infer<typeof tasklistConfigForm>;
