import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { CACHE_CONTROL_KEY } from '../decorators/cache-control.decorator';

@Injectable()
export class CacheControlInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const cacheControl = this.reflector.getAllAndOverride<string | undefined>(
      CACHE_CONTROL_KEY,
      [context.getHandler(), context.getClass()],
    );

    context
      .switchToHttp()
      .getResponse()
      .set('Cache-Control', cacheControl ?? 'no-store');

    return next.handle();
  }
}
