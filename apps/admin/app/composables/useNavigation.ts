import type { LucideIcon } from '@lucide/vue';
import {
  BadgeCheck,
  BookBookmark,
  CircleQuestionMark,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  UserGroup,
  Users,
} from '@lucide/vue';
import {
  EntitlementKey,
  type List,
  OrganizationRole,
  OrganizationType,
} from '@kanopa/types';

interface NavItem {
  key: string;
  url: string;
  display?: boolean;
  enabled?: boolean;
  icon: LucideIcon;
  exact?: boolean;
  wip?: boolean;
}

interface NavGroup {
  key: string;
  showLabel?: boolean;
  display?: boolean;
  enabled?: boolean;
  items: List<NavItem>;
}

export default function useNavigation() {
  const organization = useActiveOrganization();

  return computed<List<NavGroup>>(() => {
    const groups: List<NavGroup> = [
      {
        key: 'general',
        items: [
          {
            key: 'dashboard',
            url: '/',
            icon: LayoutDashboard,
            exact: true,
          },
        ],
      },
      {
        key: 'learning',
        showLabel: true,
        items: [
          {
            key: 'programs',
            url: '/programs',
            display: hasRole(OrganizationRole.Creator).value,
            icon: BookBookmark,
          },
          {
            key: 'cohorts',
            url: '/cohorts',
            display: hasRole(OrganizationRole.Creator, OrganizationRole.Trainer)
              .value,
            icon: UserGroup,
            enabled: false,
            wip: true,
          },
        ],
      },
      {
        key: 'sells',
        showLabel: true,
        display: false,
        items: [
          {
            key: 'shop',
            url: '/shop',
            enabled: hasFeature(EntitlementKey.Store).value,
            display: hasRole(OrganizationRole.Creator).value,
            icon: ShoppingBag,
          },
        ],
      },
      {
        key: 'admin',
        showLabel: true,
        items: [
          {
            key: 'users',
            url: '/users',
            icon: Users,
            display: hasRole().value,
            enabled: false,
            wip: true,
          },
          {
            key: 'support',
            url: '/support',
            display: hasRole(
              OrganizationRole.Support1,
              OrganizationRole.Support2,
            ).value,
            icon: CircleQuestionMark,
            enabled: false,
            wip: true,
          },
          {
            key: 'qualiopi-audit',
            url: '/qualiopi-audit',
            enabled: organization.value.qualiopiCertified && false, // todo: enable it when developed — @loicmaes
            display:
              hasRole().value
              && hasFeature(EntitlementKey.Qualiopi).value
              && organization.value.type === OrganizationType.LearningProvider,
            icon: BadgeCheck,
            wip: true,
          },
          {
            key: 'settings',
            url: '/settings',
            display: hasRole().value,
            icon: Settings,
          },
        ],
      },
    ];
    return groups
      .filter(g => g.display === undefined || g.display)
      .map(g => ({
        ...g,
        items: g.items.filter(i => i.display === undefined || i.display),
      }))
      .filter(g => g.items.length > 0);
  });
}
