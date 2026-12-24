import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './common/database/database.module';
import { ServicesModule } from './common/services/services.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { InjectContextMiddleware } from './common/middleware/inject-context.middleware';
import { BillingModule } from './billing/billing.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { InjectOrganizationMiddleware } from './common/middleware/inject-organization.middleware';
import { ProgramsModule } from './programs/programs.module';
import { StorageModule } from './storage/storage.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    DatabaseModule,
    ServicesModule,
    ThrottlerModule.forRoot([
      { name: 'short', limit: 10, ttl: 1000 },
      { name: 'default', limit: 100, ttl: 60_000 },
    ]),
    ScheduleModule.forRoot(),
    BillingModule,
    OrganizationsModule,
    ProgramsModule,
    StorageModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(InjectContextMiddleware).forRoutes('*');
    consumer.apply(InjectOrganizationMiddleware).forRoutes('*');
  }
}
