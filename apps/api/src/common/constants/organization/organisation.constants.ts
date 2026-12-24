import { ASSET_INCLUDES } from '../system/asset.constants';

export const ORGANIZATION_INCLUDES = {
  relPlan: {
    include: {
      linkedEntitlements: true,
    },
  },
  relLogo: {
    include: ASSET_INCLUDES,
  },
  linkedEntitlementsOverride: true,
  linkedMemberships: {
    select: {
      role: true,
    },
  },
} as const;
