import type { OrganizationPaletteToken } from '~/utils/organizationPalette';
import { generateOrganizationPalette, pickOrganizationPalette } from '~/utils/organizationPalette';

/** Light and dark palettes for one raw accent color, independent of the current color mode. */
export default function useColorPalette(
  color: MaybeRefOrGetter<string>,
  tokens?: OrganizationPaletteToken[],
) {
  return computed(() => {
    const { light, dark } = generateOrganizationPalette(toValue(color));

    return {
      light: pickOrganizationPalette(light, tokens),
      dark: pickOrganizationPalette(dark, tokens),
    };
  });
}
