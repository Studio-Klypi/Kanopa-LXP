export class BytesUtils {
  private static UNITS = ["o", "Ko", "Mo", "Go", "To"] as const;

  static format(bytes: number, locale: string = "fr-FR"): string {
    const value = Math.max(0, bytes);
    if (value < 1024) return `${Math.round(value)} ${this.UNITS[0]}`;

    const exponent = Math.min(
      Math.floor(Math.log(value) / Math.log(1024)),
      this.UNITS.length - 1,
    );
    const scaled = value / 1024 ** exponent;
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }).format(scaled);
    return `${formatted} ${this.UNITS[exponent]}`;
  }
}
