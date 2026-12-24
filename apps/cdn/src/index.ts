export interface Env {
  BUCKET: R2Bucket;
  SIGNING_KEY: string;
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded.padEnd(padded.length + ((4 - (padded.length % 4)) % 4), '='));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/**
 * Verifies `sig` against `${key}\n${exp}\n${dl}` using WebCrypto's HMAC
 * verify, which compares digests in constant time internally — no manual
 * comparison needed. Must stay byte-for-byte compatible with how the API
 * signs URLs (SignedUrlUtils.buildPrivateUrl).
 */
async function verifySignature(
  signingKey: string,
  key: string,
  exp: string,
  dl: string,
  sig: string,
): Promise<boolean> {
  let signatureBytes: Uint8Array;
  try {
    signatureBytes = base64UrlToBytes(sig);
  } catch {
    return false;
  }

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(signingKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  return crypto.subtle.verify(
    'HMAC',
    cryptoKey,
    signatureBytes,
    new TextEncoder().encode(`${key}\n${exp}\n${dl}`),
  );
}

function buildContentDisposition(
  download: boolean,
  encodedFilename: string,
): string {
  const decoded = decodeURIComponent(encodedFilename).replace(/"/g, "'");
  const type = download ? 'attachment' : 'inline';
  return `${type}; filename="${decoded}"; filename*=UTF-8''${encodedFilename}`;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response('Method not allowed.', {
        status: 405,
        headers: { allow: 'GET, HEAD' },
      });

    const url = new URL(request.url);
    const key = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    const exp = url.searchParams.get('exp');
    const dl = url.searchParams.get('dl') === '1' ? '1' : '0';
    const sig = url.searchParams.get('sig');

    if (!key || !exp || !sig)
      return new Response('Missing signature parameters.', { status: 403 });

    const expSeconds = Number(exp);
    if (!Number.isFinite(expSeconds) || Date.now() > expSeconds * 1000)
      return new Response('Link has expired.', { status: 403 });

    if (!(await verifySignature(env.SIGNING_KEY, key, exp, dl, sig)))
      return new Response('Invalid signature.', { status: 403 });

    const remainingSeconds = Math.max(0, Math.floor(expSeconds - Date.now() / 1000));
    const download = dl === '1';

    if (request.method === 'HEAD') {
      const object = await env.BUCKET.head(key);
      if (!object) return new Response(null, { status: 404 });

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set('etag', object.httpEtag);
      headers.set('accept-ranges', 'bytes');
      headers.set('cache-control', `private, max-age=${remainingSeconds}`);
      headers.set('x-content-type-options', 'nosniff');
      if (object.customMetadata?.filename)
        headers.set(
          'content-disposition',
          buildContentDisposition(download, object.customMetadata.filename),
        );

      return new Response(null, { status: 200, headers });
    }

    const object = await env.BUCKET.get(key, {
      onlyIf: request.headers,
      range: request.headers,
    });
    if (!object) return new Response('Not found.', { status: 404 });

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('accept-ranges', 'bytes');
    headers.set('cache-control', `private, max-age=${remainingSeconds}`);
    headers.set('x-content-type-options', 'nosniff');
    if (object.customMetadata?.filename)
      headers.set(
        'content-disposition',
        buildContentDisposition(download, object.customMetadata.filename),
      );

    if (!('body' in object) || !object.body)
      return new Response(null, { status: 304, headers });

    if (object.range && 'offset' in object.range) {
      const start = object.range.offset ?? 0;
      const length = object.range.length ?? object.size - start;
      headers.set('content-range', `bytes ${start}-${start + length - 1}/${object.size}`);
      return new Response(object.body, { status: 206, headers });
    }

    return new Response(object.body, { status: 200, headers });
  },
};
