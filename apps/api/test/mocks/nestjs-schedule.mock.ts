export const Cron = (..._cronArgs: unknown[]) => () => undefined;

export class ScheduleModule {
  static forRoot(_options?: unknown) {
    return { module: ScheduleModule, global: true };
  }
}
