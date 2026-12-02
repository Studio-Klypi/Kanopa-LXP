import { Seeder } from '../../types/seeder';
import data from './data/plans.data';

export class PlanSeeder extends Seeder {
  async seed() {
    for (const plan of data) {
      const { entitlements, ...data } = plan;

      await this.db.plan.upsert({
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
    }
  }
}
