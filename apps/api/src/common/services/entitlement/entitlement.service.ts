import { Injectable } from '@nestjs/common';
import { EntitlementKey } from '@prisma/client';
import { OrganizationEntity } from '../../entities/organization/organization.entity';

@Injectable()
export class EntitlementService {
  resolve<T = number | boolean | null>(
    organization: OrganizationEntity,
    key: EntitlementKey,
  ): T {
    const override = organization.entitlementOverrides.find(
      (o) => o.key === key,
    );
    if (override !== undefined) return override.value as T;

    const plan = organization.plan.entitlements.find((e) => e.key === key);
    if (plan !== undefined) return plan.value as T;

    const defaultValue = key.startsWith('limit') ? 0 : false;
    return defaultValue as T;
  }
}
