import { z } from 'zod';
import { LinkDisplay, LinkTarget } from '@kanopa/types';

export const linkConfigExtForm = z.object({
  display: z.enum(LinkDisplay),
  target: z.enum(LinkTarget),
});
export type LinkConfigExtPayload = z.infer<typeof linkConfigExtForm>;
