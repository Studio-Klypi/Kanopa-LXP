import { z } from 'zod';

export const carouselConfigExtForm = z.object({
  loop: z.boolean(),
});
export type CarouselConfigExtPayload = z.infer<typeof carouselConfigExtForm>;
