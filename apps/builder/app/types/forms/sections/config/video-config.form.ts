import { z } from 'zod';
import { VideoProvider } from '@kanopa/types';

export const videoConfigSchema = z.object({
  provider: z.enum(VideoProvider),
  externalId: z.string(),
  externalHash: z.string().nullable().optional(),
});
export type VideoConfigPayload = z.infer<typeof videoConfigSchema>;
