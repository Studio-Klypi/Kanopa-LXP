import { Module } from '@nestjs/common';
import { PlansModule } from './plans/plans.module';
import { RouterModule } from '@nestjs/core';

@Module({
  imports: [
    PlansModule,
    RouterModule.register([
      {
        path: 'billing',
        children: [PlansModule],
      },
    ]),
  ],
})
export class BillingModule {}
