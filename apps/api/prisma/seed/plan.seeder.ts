import { Seeder } from '../../types/seeder';
import data from './data/plans.data';

export class PlanSeeder extends Seeder {
  async seed() {
    for (const plan of data) {
      const { entitlements, ...data } = plan;

      const { id: planId } = await this.db.plan.upsert({
        where: {
          key: plan.key,
        },
        create: {
          ...data,
          linkedEntitlements: {
            createMany: {
              data: entitlements,
            },
          },
        },
        update: {},
      });

      for (const entitlement of entitlements) {
        await this.db.planEntitlement.upsert({
          where: {
            id: { planId, key: entitlement.key },
          },
          create: { planId, ...entitlement },
          update: { value: entitlement.value },
        });
      }
    }
  }
}
