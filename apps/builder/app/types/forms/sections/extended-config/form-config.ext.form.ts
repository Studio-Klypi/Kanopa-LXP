import { z } from 'zod';

export const formConfigExtForm = z.object({
  allowEdit: z.boolean(),
});
export type FormConfigExtPayload = z.infer<typeof formConfigExtForm>;
