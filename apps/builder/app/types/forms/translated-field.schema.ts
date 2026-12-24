import { z } from 'zod';
import { Language } from '@kanopa/types';

export const translatedField = z.record(
  z.enum(Language),
  z.string().nullable().optional(),
);

function isTranslatedFieldFilled(
  value: Record<string, string | null | undefined> | null | undefined,
): boolean {
  if (!value) return false;
  return Object.values(value).some(v => typeof v === 'string' && v.length > 0);
}

/**
 * Attach to `.superRefine()` on any schema shaped like `{ decorative, alt,
 * assetId? }`: alt becomes required (at least one language) once the image
 * isn't decorative — mirrors the API's own `@ValidateIf` + `MinLanguage(1)`
 * on the equivalent DTOs, so front and back agree on the same rule.
 */
export function requireAltWhenNotDecorative(
  data: {
    decorative: boolean;
    alt?: Record<string, string | null | undefined> | null;
    assetId?: string | null;
  },
  ctx: { addIssue: (issue: { code: 'custom'; path: string[]; message: string }) => void },
) {
  const hasAsset = data.assetId === undefined ? true : !!data.assetId;
  if (hasAsset && !data.decorative && !isTranslatedFieldFilled(data.alt)) {
    ctx.addIssue({
      code: 'custom',
      path: ['alt'],
      message: 'Alternative text is required when the image is not decorative',
    });
  }
}
