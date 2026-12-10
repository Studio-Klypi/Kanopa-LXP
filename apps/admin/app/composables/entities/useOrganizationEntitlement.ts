import type { EntitlementKey } from '@kanopa/types';

export default function useOrganizationEntitlement<T = number | boolean | null>(
  key: EntitlementKey,
) {
  const organization = useActiveOrganization();

  return computed((): T => {
    const organizationEntitlement
      = organization.value.entitlementOverrides.find(e => e.key === key)?.value;
    const planEntitlement = organization.value.plan.entitlements.find(
      e => e.key === key,
    )?.value;
    const defaultValue = key.startsWith('limit') ? 0 : false;

    if (organizationEntitlement !== undefined)
      return organizationEntitlement as T;
    if (planEntitlement !== undefined) return planEntitlement as T;
    return defaultValue as T;
  });
}
