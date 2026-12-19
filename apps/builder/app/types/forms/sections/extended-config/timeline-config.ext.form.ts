import { z } from 'zod';
import { TimelineOrientation } from '@kanopa/types';

export const timelineConfigExtForm = z.object({
  orientation: z.enum(TimelineOrientation),
});
export type TimelineConfigExtPayload = z.infer<typeof timelineConfigExtForm>;
