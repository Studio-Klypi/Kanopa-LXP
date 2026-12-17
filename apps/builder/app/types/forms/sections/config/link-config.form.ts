import { z } from 'zod';

export const linkConfigSchema = z.object({
  url: z.url(),
});
export type LinkConfigPayload = z.infer<typeof linkConfigSchema>;
