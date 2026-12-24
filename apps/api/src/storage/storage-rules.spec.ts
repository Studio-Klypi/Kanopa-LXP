import {
  AssetPurpose,
  AssetVisibility,
  effectiveMaxSizeMb,
  isMimeTypeAccepted,
  STORAGE_PURPOSE_RULES,
} from '@kanopa/types';

describe('STORAGE_PURPOSE_RULES', () => {
  it('rejects SVG for every purpose', () => {
    for (const purpose of Object.values(AssetPurpose)) {
      expect(isMimeTypeAccepted(purpose, 'image/svg+xml')).toBe(false);
    }
  });

  it('marks program covers and org branding as public images capped at 10MB', () => {
    for (const purpose of [AssetPurpose.ProgramCover, AssetPurpose.OrgBranding]) {
      const rule = STORAGE_PURPOSE_RULES[purpose];
      expect(rule.visibility).toBe(AssetVisibility.Public);
      expect(rule.maxSizeMb).toBe(10);
      expect(rule.acceptedMimeTypes).toEqual(
        expect.arrayContaining(['image/jpeg', 'image/png', 'image/webp']),
      );
    }
  });

  it('allows gifs for section images but not for link previews', () => {
    expect(isMimeTypeAccepted(AssetPurpose.SectionImage, 'image/gif')).toBe(true);
    expect(isMimeTypeAccepted(AssetPurpose.LinkPreview, 'image/gif')).toBe(false);
  });

  it('accepts office, opendocument, pdf, text and zip for section files, with no fixed ceiling', () => {
    const rule = STORAGE_PURPOSE_RULES[AssetPurpose.SectionFile];
    expect(rule.maxSizeMb).toBeNull();
    for (const mime of [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.oasis.opendocument.text',
      'text/csv',
      'application/zip',
    ]) {
      expect(rule.acceptedMimeTypes).toContain(mime);
    }
  });

  it('leaves submission and packageSource with no static mime allowlist (resolved elsewhere)', () => {
    expect(STORAGE_PURPOSE_RULES[AssetPurpose.Submission].acceptedMimeTypes).toHaveLength(0);
    expect(STORAGE_PURPOSE_RULES[AssetPurpose.PackageSource].acceptedMimeTypes).toHaveLength(0);
  });
});

describe('effectiveMaxSizeMb', () => {
  it('caps a fixed base size at the plan limit when the plan is stricter', () => {
    expect(effectiveMaxSizeMb(10, 5)).toBe(5);
  });

  it('keeps the fixed base size when the plan allows more', () => {
    expect(effectiveMaxSizeMb(10, 500)).toBe(10);
  });

  it('falls back entirely to the plan limit when there is no fixed base (sectionFile, submission)', () => {
    expect(effectiveMaxSizeMb(null, 2048)).toBe(2048);
  });
});
