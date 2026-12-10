import type { OrganizationPaletteToken } from '~/utils/organizationPalette';
import { toCssVariables } from '~/utils/organizationPalette';

/**
 * Light and dark CSS custom properties for one raw accent color, scoped to
 * whatever element they're bound to via `:style` — takes a hex (or any CSS
 * color string) directly instead of an Organization, and returns both modes
 * at once rather than resolving to the current color mode.
 */
export default function useColorThemeVars(
  color: MaybeRefOrGetter<string>,
  tokens?: OrganizationPaletteToken[],
) {
  const palette = useColorPalette(color, tokens);

  return computed(() => ({
    light: toCssVariables(palette.value.light),
    dark: toCssVariables(palette.value.dark),
  }));
}
