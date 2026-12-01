import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  get<T = unknown>(key: string): T | undefined {
    return process.env[key] as unknown as T;
  }
}

export class ConfigModule {
  static forRoot(_options?: unknown) {
    return { module: ConfigModule, global: true };
  }
}
