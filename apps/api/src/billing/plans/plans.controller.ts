import { Controller, Get, UseGuards } from '@nestjs/common';
import { PlansService } from './plans.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppGuard } from '../../common/guards/app.guard';
import { App } from '@kanopa/types';

@ApiTags('Plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @Get('public')
  @UseGuards(AppGuard.for(App.Auth, App.Learn, App.Admin)) // todo: add website app to authorize list - @loicmaes
  @ApiOperation({ summary: 'Get public plans' })
  async getPublic() {
    return this.plansService.getPublic();
  }
}
