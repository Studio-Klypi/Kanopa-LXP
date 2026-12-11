import { converter, formatCss, wcagContrast } from 'culori';

const toOklch = converter('oklch');

interface Oklch {
  l: number;
  c: number;
  h: number;
}

export type OrganizationPaletteToken
  = | 'primary'
    | 'primary-foreground'
    | 'sidebar-primary'
    | 'sidebar-primary-foreground'
    | 'secondary'
    | 'secondary-foreground'
    | 'accent'
    | 'accent-foreground'
    | 'sidebar-accent'
    | 'sidebar-accent-foreground'
    | 'muted'
    | 'muted-foreground'
    | 'card'
    | 'card-foreground'
    | 'popover'
    | 'popover-foreground'
    | 'border'
    | 'sidebar-border'
    | 'input'
    | 'sidebar-ring'
    | 'ring';

export type OrganizationPalette = Record<OrganizationPaletteToken, string>;

export function pickOrganizationPalette(
  palette: OrganizationPalette,
  tokens?: OrganizationPaletteToken[],
): Partial<OrganizationPalette> {
  if (!tokens) return palette;

  return Object.fromEntries(tokens.map(token => [token, palette[token]]));
}

export function toCssVariables(
  tokens: Partial<OrganizationPalette>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens).map(([token, value]) => [`--${token}`, value]),
  );
}

/**
 * Lightness/chroma "ladder" lifted from the default palette (tailwind.css).
 * Hue is dropped from every entry below: it is always replaced by the
 * organization accent's hue. Chroma is scaled by how saturated the accent
 * is relative to the default primary, so a muted accent yields a muted
 * palette and a vivid one yields a vivid palette.
 */
const LADDER = {
  light: {
    referenceChroma: 0.1355, // default --primary chroma
    secondary: { l: 0.882, c: 0.0123 },
    muted: { l: 0.9218, c: 0.0094 },
    mutedForeground: { l: 0.5711, c: 0.035 },
    accent: { l: 0.8777, c: 0.0298 },
    card: { l: 0.9904, c: 0.0045 },
    popover: { l: 0.9904, c: 0.0045 },
    border: { l: 0.9374, c: 0.0076 },
    ring: { l: 0.8722, c: 0.055 },
    inkDark: { l: 0.2022, c: 0.0101 },
    inkLight: { l: 0.9904, c: 0.0045 },
  },
  dark: {
    primary: { l: 0.6419, c: 0.1636 },
    secondary: { l: 0.2648, c: 0.0165 },
    muted: { l: 0.235, c: 0.0155 },
    mutedForeground: { l: 0.5881, c: 0.0348 },
    accent: { l: 0.3894, c: 0.0661 },
    card: { l: 0.1433, c: 0.0057 },
    popover: { l: 0.1433, c: 0.0057 },
    border: { l: 0.3726, c: 0.0303 },
    ring: { l: 0.266, c: 0.0696 },
    inkDark: { l: 0.1433, c: 0.0057 },
    inkLight: { l: 0.9759, c: 0.0029 },
  },
};

const CHROMA_SCALE_RANGE = { min: 0.3, max: 2.5 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function css({ l, c, h }: Oklch) {
  return formatCss({ mode: 'oklch', l, c, h });
}

/** Picks whichever of the two inks contrasts best against `background`. */
function foregroundFor(background: Oklch, inkDark: Oklch, inkLight: Oklch) {
  const bg = css(background);
  const dark = css(inkDark);
  const light = css(inkLight);

  return wcagContrast(bg, dark) >= wcagContrast(bg, light) ? dark : light;
}

export function generateOrganizationPalette(accentColor: string): {
  light: OrganizationPalette;
  dark: OrganizationPalette;
} {
  const accent = toOklch(accentColor) ?? {
    mode: 'oklch' as const,
    l: 0.4639,
    c: LADDER.light.referenceChroma,
    h: 253.6633,
  };
  const hue = accent.h ?? 0;
  const chromaScale = clamp(
    accent.c / LADDER.light.referenceChroma,
    CHROMA_SCALE_RANGE.min,
    CHROMA_SCALE_RANGE.max,
  );

  const tint = (ref: { l: number; c: number }): Oklch => ({
    l: ref.l,
    c: ref.c * chromaScale,
    h: hue,
  });
  const ink = (ref: { l: number; c: number }): Oklch => ({
    l: ref.l,
    c: ref.c,
    h: hue,
  });

  const primaryLight: Oklch = { l: accent.l, c: accent.c, h: hue };
  const primaryDark = tint(LADDER.dark.primary);

  const light = {
    secondary: tint(LADDER.light.secondary),
    muted: tint(LADDER.light.muted),
    mutedForeground: tint(LADDER.light.mutedForeground),
    accent: tint(LADDER.light.accent),
    card: tint(LADDER.light.card),
    popover: tint(LADDER.light.popover),
    border: tint(LADDER.light.border),
    ring: tint(LADDER.light.ring),
    inkDark: ink(LADDER.light.inkDark),
    inkLight: ink(LADDER.light.inkLight),
  };
  const dark = {
    secondary: tint(LADDER.dark.secondary),
    muted: tint(LADDER.dark.muted),
    mutedForeground: tint(LADDER.dark.mutedForeground),
    accent: tint(LADDER.dark.accent),
    card: tint(LADDER.dark.card),
    popover: tint(LADDER.dark.popover),
    border: tint(LADDER.dark.border),
    ring: tint(LADDER.dark.ring),
    inkDark: ink(LADDER.dark.inkDark),
    inkLight: ink(LADDER.dark.inkLight),
  };

  return {
    light: {
      'primary': css(primaryLight),
      'primary-foreground': foregroundFor(
        primaryLight,
        light.inkDark,
        light.inkLight,
      ),
      'sidebar-primary': css(primaryLight),
      'sidebar-primary-foreground': foregroundFor(
        primaryLight,
        light.inkDark,
        light.inkLight,
      ),
      'secondary': css(light.secondary),
      'secondary-foreground': foregroundFor(
        light.secondary,
        light.inkDark,
        light.inkLight,
      ),
      'accent': css(light.accent),
      'accent-foreground': foregroundFor(
        light.accent,
        light.inkDark,
        light.inkLight,
      ),
      'sidebar-accent': css(light.accent),
      'sidebar-accent-foreground': foregroundFor(
        light.accent,
        light.inkDark,
        light.inkLight,
      ),
      'muted': css(light.muted),
      'muted-foreground': css(light.mutedForeground),
      'card': css(light.card),
      'card-foreground': foregroundFor(
        light.card,
        light.inkDark,
        light.inkLight,
      ),
      'popover': css(light.popover),
      'popover-foreground': foregroundFor(
        light.popover,
        light.inkDark,
        light.inkLight,
      ),
      'border': css(light.border),
      'sidebar-border': css(light.border),
      'input': css(light.border),
      'ring': css(light.ring),
      'sidebar-ring': css(light.ring),
    },
    dark: {
      'primary': css(primaryDark),
      'primary-foreground': foregroundFor(
        primaryDark,
        dark.inkDark,
        dark.inkLight,
      ),
      'sidebar-primary': css(primaryDark),
      'sidebar-primary-foreground': foregroundFor(
        primaryDark,
        dark.inkDark,
        dark.inkLight,
      ),
      'secondary': css(dark.secondary),
      'secondary-foreground': foregroundFor(
        dark.secondary,
        dark.inkDark,
        dark.inkLight,
      ),
      'accent': css(dark.accent),
      'accent-foreground': foregroundFor(
        dark.accent,
        dark.inkDark,
        dark.inkLight,
      ),
      'sidebar-accent': css(dark.accent),
      'sidebar-accent-foreground': foregroundFor(
        dark.accent,
        dark.inkDark,
        dark.inkLight,
      ),
      'muted': css(dark.muted),
      'muted-foreground': css(dark.mutedForeground),
      'card': css(dark.card),
      'card-foreground': foregroundFor(dark.card, dark.inkDark, dark.inkLight),
      'popover': css(dark.popover),
      'popover-foreground': foregroundFor(
        dark.popover,
        dark.inkDark,
        dark.inkLight,
      ),
      'border': css(dark.border),
      'sidebar-border': css(dark.border),
      'input': css(dark.border),
      'ring': css(dark.ring),
      'sidebar-ring': css(dark.ring),
    },
  };
}
