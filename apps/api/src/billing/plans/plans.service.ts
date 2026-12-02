import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';
import { PLAN_INCLUDES } from '../../common/constants/billing/plan.constants';
import { ApiResponse } from '@kanopa/types';
import { PlanEntity } from '../../common/entities/billing/plan.entity';

@Injectable()
export class PlansService {
  constructor(private readonly db: DatabaseService) {}

  async getPublic() {
    const plans = await this.db.plan.findMany({
      where: {
        public: true,
      },
      include: {
        ...PLAN_INCLUDES,
      },
    });

    return new ApiResponse(plans.map((plan) => new PlanEntity(plan)));
  }
}
