import { ALIAS_REGEX, OrganizationType } from '@kanopa/types';
import { z } from 'zod';

export const createOrganizationSchema = z.object({
  // step 1
  name: z.string(),
  alias: z.string().regex(ALIAS_REGEX),
  type: z.enum(OrganizationType),
  // step 2
  logo: z.file().optional(),
  accentColor: z.hex().optional(),
  // step 3
  legalName: z.string().optional(),
  registrationNumber: z.string().optional(),
  activityDeclarationNumber: z.string().optional(),
  country: z.string().uppercase().length(2),
  qualiopiCertified: z.boolean().optional(),
  // step 4
  planId: z.string(),
});
export type CreateOrganizationPayload = z.infer<
  typeof createOrganizationSchema
>;
