import { createHmac } from 'node:crypto';

export class SignedUrlUtils {
  /**
   * HMAC-SHA256 of `message`, base64url-encoded without padding. Must stay
   * byte-for-byte compatible with the cdn Worker's verification (same
   * algorithm, same message format), even though the Worker verifies it
   * using WebCrypto instead of Node's `crypto` module.
   */
  static sign(secret: string, message: string): string {
    return createHmac('sha256', secret).update(message).digest('base64url');
  }

  static buildPrivateUrl(
    key: string,
    options: { download?: boolean } = {},
  ): string {
    const ttlSeconds = Number(process.env.FILES_URL_TTL_SECONDS);
    const hourCeilSeconds = Math.ceil(Date.now() / 1000 / 3600) * 3600;
    const exp = hourCeilSeconds + ttlSeconds;
    const dl = options.download ? '1' : '0';

    const signature = this.sign(
      process.env.FILES_SIGNING_KEY as string,
      `${key}\n${exp}\n${dl}`,
    );

    return `${process.env.FILES_BASE_URL}/${key}?exp=${exp}&dl=${dl}&sig=${signature}`;
  }
}
