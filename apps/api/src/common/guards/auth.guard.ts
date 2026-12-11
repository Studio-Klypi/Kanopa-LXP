import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request>();
    if (!req.ctx.session || !req.ctx.user)
      throw new UnauthorizedException(
        'Should be authenticated. (invalid session)',
      );
    return true;
  }
}
