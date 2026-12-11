import { z } from 'zod';
import { PASSWORD_REGEX } from '@kanopa/types';

export const passwordSchema = z
  .object({
    current: z.string().regex(PASSWORD_REGEX),
    new: z.string().regex(PASSWORD_REGEX),
    confirm: z.string().regex(PASSWORD_REGEX),
    logout: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.confirm === data.current || data.new === data.current)
      ctx.addIssue({
        code: 'custom',
        path: ['new'],
      });
    if (data.new !== data.confirm)
      ctx.addIssue({
        code: 'custom',
        path: ['confirm'],
      });
  });
export type PasswordPayload = z.infer<typeof passwordSchema>;
