import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
  invitationCode: z.string().optional(),
  accept: z.boolean().superRefine((data, ctx) => {
    if (!data) ctx.addIssue({ code: 'custom' });
  }),
});
export type RegisterPayload = z.infer<typeof registerSchema>;
