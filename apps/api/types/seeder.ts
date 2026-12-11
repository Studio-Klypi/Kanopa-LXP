import { PrismaClient } from '@prisma/client';

export class Seeder {
  private name = this.constructor.name;

  constructor(readonly db: PrismaClient) {}

  start() {
    console.log(`[${this.name}] 🌱 Seeding started...`);
  }
  end(elapsed: number = 0) {
    console.log(`[${this.name}] 🌳 Seeded completed in ${elapsed}ms`);
  }

  async seed() {}
}
