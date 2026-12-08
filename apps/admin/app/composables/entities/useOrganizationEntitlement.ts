import type { EntitlementKey } from '@kanopa/types';

export default function useOrganizationEntitlement(key: EntitlementKey) {
  const organization = useActiveOrganization();

  return computed(() => {
    const organizationEntitlement
      = organization.value.entitlementOverrides.find(e => e.key === key)?.value;
    const planEntitlement = organization.value.plan.entitlements.find(
      e => e.key === key,
    )?.value;
    const defaultValue = key.startsWith('limit') ? 0 : false;

    if (organizationEntitlement !== undefined) return organizationEntitlement;
    if (planEntitlement !== undefined) return planEntitlement;
    return defaultValue;
  });
}
