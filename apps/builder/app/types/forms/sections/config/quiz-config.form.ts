import { z } from 'zod';
import { QuizQuestionType } from '@kanopa/types';
import { toTypedSchema } from '@vee-validate/zod';
import type { InferInput, InferOutput } from 'vee-validate';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

const quizOptionForm = z.object({
  lineageId: z.string().optional(),
  label: translatedField,
  isCorrect: z.boolean(),
});

export const quizConfigForm = z.object({
  questions: z.array(
    z.object({
      lineageId: z.string().optional(),
      type: z.enum(QuizQuestionType),
      prompt: translatedField,
      required: z.boolean(),
      assetId: z.string().nullable().optional(),
      imageAlt: translatedField.nullable().optional(),
      options: z.array(quizOptionForm),
    }),
  ),
});

const _quizConfigTypedSchema = toTypedSchema(quizConfigForm);

// `useForm`'s `form` object is typed from these two (the schema's input and
// output can differ, e.g. a translated field's value is optional on input
// but always present on output) — any component typing a `form` prop against
// this config must reuse them both, not just `QuizConfigPayload`.
export type QuizConfigValues = InferInput<typeof _quizConfigTypedSchema>;
export type QuizConfigPayload = InferOutput<typeof _quizConfigTypedSchema>;
