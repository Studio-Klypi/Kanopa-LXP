import { z } from 'zod';
import { FileCategory } from '@kanopa/types';

export const uploadConfigExtForm = z.object({
  acceptedTypes: z.array(z.enum(FileCategory)),
  maxFiles: z.number().min(1).max(20),
  maxSizeMb: z.number().min(1).max(100),
});
export type UploadConfigExtPayload = z.infer<typeof uploadConfigExtForm>;
