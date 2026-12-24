import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../../common/database/database.service';
import { StorageQuotaService } from './storage-quota.service';

describe('StorageQuotaService (integration, real Postgres)', () => {
  let db: DatabaseService;
  let service: StorageQuotaService;
  let organizationId: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StorageQuotaService, DatabaseService],
    }).compile();

    db = module.get(DatabaseService);
    service = module.get(StorageQuotaService);
  });

  beforeEach(async () => {
    const plan = await db.plan.findFirstOrThrow();
    const organization = await db.organization.create({
      data: {
        type: 'freelance',
        alias: `storage-quota-test-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: 'Storage Quota Test Org',
        country: 'FR',
        planId: plan.id,
        relStorage: { create: {} },
      },
    });
    organizationId = organization.id;
  });

  afterEach(async () => {
    await db.organizationStorage.deleteMany({ where: { organizationId } });
    await db.organization.deleteMany({ where: { id: organizationId } });
  });

  afterAll(async () => {
    await db.$disconnect();
  });

  it('reserves when there is enough room', async () => {
    const limitBytes = service.mbToBytes(100);
    const ok = await service.reserve(organizationId, service.mbToBytes(10), limitBytes);
    expect(ok).toBe(true);

    const usage = await service.getUsage(organizationId);
    expect(usage.reservedBytes).toBe(service.mbToBytes(10));
  });

  it('refuses a reservation that would exceed the limit', async () => {
    const limitBytes = service.mbToBytes(10);
    const ok = await service.reserve(organizationId, service.mbToBytes(20), limitBytes);
    expect(ok).toBe(false);

    const usage = await service.getUsage(organizationId);
    expect(usage.reservedBytes).toBe(0n);
  });

  it('never lets two concurrent reservations together exceed the quota', async () => {
    const limitBytes = service.mbToBytes(10);

    const [first, second] = await Promise.all([
      service.reserve(organizationId, service.mbToBytes(6), limitBytes),
      service.reserve(organizationId, service.mbToBytes(6), limitBytes),
    ]);

    // 6 + 6 = 12 > 10, so exactly one of the two concurrent reservations must win.
    expect([first, second].filter(Boolean)).toHaveLength(1);

    const usage = await service.getUsage(organizationId);
    expect(usage.reservedBytes).toBe(service.mbToBytes(6));
  });

  it('commit turns a reservation into used bytes', async () => {
    const limitBytes = service.mbToBytes(100);
    await service.reserve(organizationId, service.mbToBytes(10), limitBytes);
    await service.commit(organizationId, service.mbToBytes(10), service.mbToBytes(8));

    const usage = await service.getUsage(organizationId);
    expect(usage.reservedBytes).toBe(0n);
    expect(usage.usedBytes).toBe(service.mbToBytes(8));
  });

  it('release frees a reservation without affecting used bytes', async () => {
    const limitBytes = service.mbToBytes(100);
    await service.reserve(organizationId, service.mbToBytes(10), limitBytes);
    await service.release(organizationId, service.mbToBytes(10));

    const usage = await service.getUsage(organizationId);
    expect(usage.reservedBytes).toBe(0n);
    expect(usage.usedBytes).toBe(0n);
  });
});
