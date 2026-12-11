import { type List, OrganizationRole } from '@kanopa/types';

export default function hasRole(...roles: List<OrganizationRole>) {
  const user = useActiveUser();
  const organization = useActiveOrganization();

  return computed(() => {
    const role = user.value.organizations.find(
      o => o.id === organization.value.id,
    )?.role;
    if (!role) return false;
    return roles.includes(role) || role === OrganizationRole.Administrator;
  });
}
