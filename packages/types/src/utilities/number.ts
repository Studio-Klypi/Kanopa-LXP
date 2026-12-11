export class NumberUtils {
  static random(min: number = 0, max: number = 9999): number {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  static currency(value: number, locale: string = "fr-FR"): string {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    return `${formatted} €`;
  }
  static thousandsSeparator(value: number, locale: string = "fr-FR"): string {
    const formatted = new Intl.NumberFormat(locale).format(value);
    return `${formatted} €`;
  }
}
