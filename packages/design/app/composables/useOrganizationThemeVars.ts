import type { Organization, UserOrganization } from '@kanopa/types';
import type { OrganizationPaletteToken } from '~/utils/organizationPalette';
import { toCssVariables } from '~/utils/organizationPalette';

/**
 * CSS custom properties for one organization's accent, scoped to whatever
 * element they're bound to via `:style` — unlike `useOrganizationTheme`,
 * nothing is written to `document.documentElement`, so the rest of the page
 * keeps its current theme.
 */
export default function useOrganizationThemeVars(
  input: MaybeRefOrGetter<Organization | UserOrganization>,
  tokens?: OrganizationPaletteToken[],
) {
  const palette = useOrganizationPalette(input, tokens);

  return computed(() => toCssVariables(palette.value));
}
