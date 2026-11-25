export class CryptoUtils {
  private static async deriveKey(secret: string): Promise<CryptoKey> {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(secret),
    );

    return crypto.subtle.importKey("raw", digest, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]);
  }
  private static toBase64(bytes: Uint8Array): string {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  private static fromBase64(value: string): Uint8Array {
    return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  }

  static async encrypt(input: string, secret: string): Promise<string> {
    const key = await this.deriveKey(secret);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(input),
      ),
    );

    const combined = new Uint8Array(iv.length + ciphertext.length);
    combined.set(iv);
    combined.set(ciphertext, iv.length);

    return this.toBase64(combined);
  }
  static async decrypt(payload: string, secret: string): Promise<string> {
    const key = await this.deriveKey(secret);
    const combined = this.fromBase64(payload);
    const iv = combined.slice(0, 12);
    const ciphertext = combined.slice(12);

    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext,
    );
    return new TextDecoder().decode(data);
  }

  static async hash(input: string): Promise<string> {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-512", data);

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  static async compare(input: string, digest: string): Promise<boolean> {
    const hash = await this.hash(input);
    return hash === digest;
  }
}
