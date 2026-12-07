import type { Organization, UserOrganization } from '@kanopa/types';
import type { OrganizationPaletteToken } from '~/utils/organizationPalette';
import { generateOrganizationPalette, pickOrganizationPalette } from '~/utils/organizationPalette';

/** Resolved (light or dark, following the current color mode) palette for one organization. */
export default function useOrganizationPalette(
  input: MaybeRefOrGetter<Organization | UserOrganization>,
  tokens?: OrganizationPaletteToken[],
) {
  const colorMode = useColorMode();

  return computed(() => {
    const organization = toValue(input);
    const mode = colorMode.value === 'dark' ? 'dark' : 'light';
    const palette = generateOrganizationPalette(organization.accentColor)[mode];

    return pickOrganizationPalette(palette, tokens);
  });
}
