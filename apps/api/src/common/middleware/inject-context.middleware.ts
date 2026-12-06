import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { AUTH_COOKIE_NAME } from '../constants/auth/session';
import { SessionService } from '../services/session/session.service';
import { UserEntity } from '../entities/auth/user.entity';
import { DeviceEntity } from '../entities/auth/device.entity';

@Injectable()
export class InjectContextMiddleware implements NestMiddleware {
  constructor(private readonly sessionService: SessionService) {}

  async use(req: Request, _: Response, next: NextFunction) {
    const token = req.cookies[AUTH_COOKIE_NAME] as string;
    req.ctx = req.ctx ?? {
      user: null,
      session: null,
      device: null,
      organization: null,
      role: null,
    };
    if (!token) return next();

    const authenticated = await this.sessionService.validate(token);
    if (!authenticated) return next();

    const { user, device, session } = authenticated;
    req.ctx = {
      ...req.ctx,
      user: user ? new UserEntity(user) : null,
      session: session ?? null,
      device: device ? new DeviceEntity(device) : null,
    };
    next();
  }
}
