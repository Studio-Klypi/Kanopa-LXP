import { z } from 'zod';
import { FormFieldScaleTemplate, FormFieldType } from '@kanopa/types';
import { toTypedSchema } from '@vee-validate/zod';
import type { InferInput, InferOutput } from 'vee-validate';
import { translatedField } from '~/types/forms/translated-field.schema.ts';

const formFieldOptionForm = z.object({
  lineageId: z.string().optional(),
  label: translatedField,
});

const formFieldForm = z.object({
  lineageId: z.string().optional(),
  type: z.enum(FormFieldType),
  label: translatedField,
  help: translatedField.nullable().optional(),
  required: z.boolean(),
  scaleMin: z.number().nullable().optional(),
  scaleMax: z.number().nullable().optional(),
  scaleMinLabel: translatedField.nullable().optional(),
  scaleMaxLabel: translatedField.nullable().optional(),
  scaleTemplate: z.enum(FormFieldScaleTemplate).nullable().optional(),
  numberMin: z.number().nullable().optional(),
  numberMax: z.number().nullable().optional(),
  options: z.array(formFieldOptionForm),
});

const formPageForm = z.object({
  lineageId: z.string().optional(),
  title: translatedField.nullable().optional(),
  description: translatedField.nullable().optional(),
  fields: z.array(formFieldForm),
});

export const formConfigForm = z.object({
  intro: translatedField.nullable().optional(),
  pages: z.array(formPageForm),
});

const _formConfigTypedSchema = toTypedSchema(formConfigForm);

// `useForm`'s `form` object is typed from these two (a translated field's
// value is optional on input but always present on output) — any component
// typing a `form` prop against this config must reuse them both, not just
// `FormConfigPayload`.
export type FormConfigValues = InferInput<typeof _formConfigTypedSchema>;
export type FormConfigPayload = InferOutput<typeof _formConfigTypedSchema>;
