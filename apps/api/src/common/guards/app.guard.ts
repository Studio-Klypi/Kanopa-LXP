import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { App, List } from '@kanopa/types';
import type { Request } from 'express';

@Injectable()
export class AppGuard implements CanActivate {
  apps: List<App> = [];

  constructor(...apps: List<App>) {
    this.apps = apps;
  }

  static for(...apps: List<App>) {
    return new AppGuard(...apps);
  }

  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Request>();
    const app = req.headers['x-app'] as string | undefined;

    if (!app) return false;
    return !this.apps.length || this.apps.includes(app as App);
  }
}
