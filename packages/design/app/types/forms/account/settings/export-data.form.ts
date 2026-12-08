import { z } from 'zod';

export const dataSchema = z.object({
  data: z.boolean().readonly(),
  organizations: z.record(z.string(), z.boolean()),
});
export type DataPayload = z.infer<typeof dataSchema>;
