import { Seeder } from '../../types/seeder';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { PlanSeeder } from './plan.seeder';

const seeders: (typeof Seeder)[] = [PlanSeeder];

function setupClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Database URL not configured.');
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}
const client = setupClient();

async function timedFunction(callback: () => Promise<void>): Promise<number> {
  const start = new Date();
  await callback();
  return Date.now() - start.getTime();
}
async function seed() {
  if (!seeders.length) {
    console.log('❌ No seeder configured yet.');
    return;
  }

  for (const seederClass of seeders) {
    const seeder = new seederClass(client);

    seeder.start();
    seeder.end(await timedFunction(async () => await seeder.seed()));
  }
}

async function main() {
  console.log('🌱 Start seeding database...\n\n---\n');
  const elapsed = await timedFunction(seed);
  console.log(`\n---\n\n✨ Database seeded in ${elapsed}ms.`);
}

void main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => await client.$disconnect());
