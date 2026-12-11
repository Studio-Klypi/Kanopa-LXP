import type { EntitlementKey } from '@kanopa/types';

export default function hasFeature(key: EntitlementKey) {
  const organization = useActiveOrganization();

  return computed(() => {
    const feature
      = organization.value.entitlementOverrides.find(e => e.key === key)
        || organization.value.plan.entitlements.find(e => e.key === key);
    if (!feature) return false;
    if (typeof feature.value !== 'boolean') return false;

    return feature.value as boolean;
  });
}
