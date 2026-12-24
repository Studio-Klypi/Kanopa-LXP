import { ALIAS_REGEX, Language, OrganizationType } from '@kanopa/types';
import { z } from 'zod';

export const organizationIdentitySchema = z.object({
  name: z.string(),
  alias: z.string().regex(ALIAS_REGEX),
  accentColor: z.preprocess(
    value => (typeof value === 'string' ? value.replace('#', '') : value),
    z.hex(),
  ),
  logoAssetId: z.string().nullable(),
  defaultLanguage: z.enum(Language),
  timezone: z.string(),
  type: z.enum(OrganizationType),
  country: z.string(),
  legalName: z.string().optional(),
  registrationNumber: z.string().optional(),
  activityDeclarationNumber: z.string().optional(),
  qualiopiCertified: z.boolean(),
});
export type OrganizationIdentityPayload = z.infer<
  typeof organizationIdentitySchema
>;
