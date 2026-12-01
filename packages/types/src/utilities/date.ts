export class DateUtils {
  /**
   * Check if a given date is before a target date.
   * @param date - Date to compare
   * @param target - Target date to compare with
   * @param includeExact - Is same time triggering positive answer
   */
  static isBefore(
    date: Date,
    target: Date,
    includeExact: boolean = true,
  ): boolean {
    if (includeExact) return date.getTime() <= target.getTime();
    return date.getTime() < target.getTime();
  }

  /**
   * Check if a given date is after a target date.
   * @param date - Date to compare
   * @param target - Target date to compare with
   * @param includeExact - Is same time triggering positive answer
   */
  static isAfter(
    date: Date,
    target: Date,
    includeExact: boolean = true,
  ): boolean {
    if (includeExact) return date.getTime() >= target.getTime();
    return date.getTime() > target.getTime();
  }

  /**
   * Check if a given date is between two targets.
   * @param date - Date to compare
   * @param options - Targets and exact behavior
   */
  static isBetween(
    date: Date,
    options: {
      start: Date;
      end: Date;
      isStartExact?: boolean;
      isEndExact?: boolean;
    },
  ): boolean {
    return (
      this.isAfter(date, options.start, options.isStartExact) &&
      this.isBefore(date, options.end, options.isEndExact)
    );
  }

  /**
   * Calculate an expiration date from a reference date.
   * @param date - Reference date to calculate expiration date
   * @param duration - Duration in seconds
   * @returns Expiration date
   */
  static expires(date: Date, duration: number): Date {
    return new Date(date.getTime() + duration * 1000);
  }
}
