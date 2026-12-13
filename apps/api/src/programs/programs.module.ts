import { Module } from '@nestjs/common';
import { DetailsModule } from './details/details.module';
import { BuilderModule } from './builder/builder.module';
import { RouterModule } from '@nestjs/core';

@Module({
  imports: [
    DetailsModule,
    BuilderModule,
    RouterModule.register([
      {
        path: 'programs',
        children: [DetailsModule, BuilderModule],
      },
    ]),
  ],
})
export class ProgramsModule {}
