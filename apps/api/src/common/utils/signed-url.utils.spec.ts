import { createHmac, webcrypto } from 'node:crypto';
import { SignedUrlUtils } from './signed-url.utils';

async function verifyWithWebCrypto(
  secret: string,
  message: string,
  signatureBase64Url: string,
): Promise<boolean> {
  const padded = signatureBase64Url
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const binary = Buffer.from(padded, 'base64');

  const key = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  return webcrypto.subtle.verify(
    'HMAC',
    key,
    binary,
    new TextEncoder().encode(message),
  );
}

describe('SignedUrlUtils', () => {
  const secret = 'test-signing-key';

  describe('sign', () => {
    it('is deterministic for the same secret and message', () => {
      const a = SignedUrlUtils.sign(secret, 'key\n1000\n0');
      const b = SignedUrlUtils.sign(secret, 'key\n1000\n0');
      expect(a).toBe(b);
    });

    it('changes when any part of the message changes', () => {
      const base = SignedUrlUtils.sign(secret, 'org1/asset1\n1000\n0');
      expect(SignedUrlUtils.sign(secret, 'org1/asset1\n1000\n1')).not.toBe(base);
      expect(SignedUrlUtils.sign(secret, 'org1/asset1\n1001\n0')).not.toBe(base);
      expect(SignedUrlUtils.sign(secret, 'org1/asset2\n1000\n0')).not.toBe(base);
    });

    it('produces unpadded base64url (no +, /, or =)', () => {
      const signature = SignedUrlUtils.sign(secret, 'org1/asset1\n1000\n0');
      expect(signature).not.toMatch(/[+/=]/);
    });

    it('matches a manual Node crypto HMAC-SHA256 computation', () => {
      const message = 'org1/asset1\n1000\n0';
      const expected = createHmac('sha256', secret)
        .update(message)
        .digest('base64url');

      expect(SignedUrlUtils.sign(secret, message)).toBe(expected);
    });

    it('is verifiable by WebCrypto, the API the cdn Worker uses', async () => {
      const message = 'org1/asset1\n1000\n0';
      const signature = SignedUrlUtils.sign(secret, message);

      await expect(
        verifyWithWebCrypto(secret, message, signature),
      ).resolves.toBe(true);
    });

    it('is rejected by WebCrypto when the secret differs', async () => {
      const message = 'org1/asset1\n1000\n0';
      const signature = SignedUrlUtils.sign(secret, message);

      await expect(
        verifyWithWebCrypto('a-different-key', message, signature),
      ).resolves.toBe(false);
    });
  });

  describe('buildPrivateUrl', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = {
        ...originalEnv,
        FILES_BASE_URL: 'https://files.kanopa.app',
        FILES_SIGNING_KEY: secret,
        FILES_URL_TTL_SECONDS: '60',
      };
    });
    afterEach(() => {
      process.env = originalEnv;
    });

    it('embeds the key, an expiry and dl=0 by default, with a valid signature', async () => {
      const url = SignedUrlUtils.buildPrivateUrl('org1/asset1');
      const parsed = new URL(url);

      expect(parsed.origin).toBe('https://files.kanopa.app');
      expect(parsed.pathname).toBe('/org1/asset1');

      const exp = parsed.searchParams.get('exp')!;
      const dl = parsed.searchParams.get('dl')!;
      const sig = parsed.searchParams.get('sig')!;

      expect(dl).toBe('0');
      await expect(
        verifyWithWebCrypto(secret, `org1/asset1\n${exp}\n${dl}`, sig),
      ).resolves.toBe(true);
    });

    it('sets dl=1 for downloads and the signature reflects it', async () => {
      const url = SignedUrlUtils.buildPrivateUrl('org1/asset1', { download: true });
      const parsed = new URL(url);
      const exp = parsed.searchParams.get('exp')!;
      const sig = parsed.searchParams.get('sig')!;

      expect(parsed.searchParams.get('dl')).toBe('1');
      await expect(
        verifyWithWebCrypto(secret, `org1/asset1\n${exp}\n1`, sig),
      ).resolves.toBe(true);
    });
  });
});
