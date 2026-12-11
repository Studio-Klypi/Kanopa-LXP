export const ORGANIZATION_INCLUDES = {
  relPlan: {
    include: {
      linkedEntitlements: true,
    },
  },
  linkedEntitlementsOverride: true,
  linkedMemberships: {
    select: {
      role: true,
    },
  },
} as const;
