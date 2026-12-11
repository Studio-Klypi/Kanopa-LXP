import { EntitlementKey } from "../entities/organization/billing.js";

export class EntitlementUtils {
  /**
   * Verbose en entitlement key
   * @param key - Entitlement key you want to verbose
   */
  static verbose(key: EntitlementKey): string {
    return key.replaceAll("_", ".");
  }
}
