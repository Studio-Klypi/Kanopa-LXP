import { z } from 'zod';

export const profileSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  email: z.email(),
  phone: z.string(),
  linkedin: z.string(),
  avatarAssetId: z.string().nullable(),
  preferences: z.object({
    showEmail: z.boolean(),
    showPhone: z.boolean(),
    showLinkedin: z.boolean(),
  }),
});
export type ProfilePayload = z.infer<typeof profileSchema>;
