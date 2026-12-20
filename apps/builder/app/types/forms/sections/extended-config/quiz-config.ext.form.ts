import { z } from 'zod';

export const quizConfigExtForm = z.object({
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
});
export type QuizConfigExtPayload = z.infer<typeof quizConfigExtForm>;
