import { z } from 'zod';
import { Language } from '@kanopa/types';

const localizedField = z.record(
  z.enum(Language),
  z.string().nullable().optional(),
);

export const programSchema = z
  .object({
    title: localizedField,
    description: localizedField,
  })
  .superRefine((value, ctx) => {
    const languages = Object.values(Language);

    const isFilled = (v?: string | null) => Boolean(v?.trim());

    const configuredLanguages = languages.filter(
      lang =>
        isFilled(value.title[lang]) || isFilled(value.description[lang]),
    );

    if (configuredLanguages.length === 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Au moins une langue doit être configurée.',
        path: ['title'],
      });
      return;
    }

    for (const lang of configuredLanguages) {
      if (!isFilled(value.title[lang])) {
        ctx.addIssue({
          code: 'custom',
          message: 'Le titre est requis pour cette langue.',
          path: ['title', lang],
        });
      }
      if (!isFilled(value.description[lang])) {
        ctx.addIssue({
          code: 'custom',
          message: 'La description est requise pour cette langue.',
          path: ['description', lang],
        });
      }
    }
  });
export type ProgramPayload = z.infer<typeof programSchema>;
