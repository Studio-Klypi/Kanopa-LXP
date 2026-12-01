import { z } from 'zod';
import { PASSWORD_REGEX } from '@kanopa/types';

export const createPasswordSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  password: z.string().regex(PASSWORD_REGEX),
});
export type CreatePasswordPayload = z.infer<typeof createPasswordSchema>;
