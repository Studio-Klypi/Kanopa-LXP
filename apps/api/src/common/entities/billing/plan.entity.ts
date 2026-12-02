import { ApiProperty } from '@nestjs/swagger';
import {
  EntitlementKey,
  Organization,
  type Plan,
  PlanEntitlement,
  type Prisma,
} from '@prisma/client';
import { Exclude } from 'class-transformer';
import { asFeature, asLimit } from '../../utils/entitlement.utils';
import type { List } from '@kanopa/types';

class PlanPrice {
  @ApiProperty() monthlyCents: number;
  @ApiProperty() yearlyCents: number;
  @ApiProperty() yearMonthlyCents: number;

  constructor(monthly: number, yearly: number) {
    this.monthlyCents = monthly;
    this.yearlyCents = yearly;
    this.yearMonthlyCents = yearly / 12;
  }
}

export class PlanEntitlementEntity {
  @ApiProperty({ enum: EntitlementKey }) key: EntitlementKey;
  @ApiProperty({ type: Object, nullable: true })
  value: Prisma.JsonValue | undefined;

  @Exclude() planId: string;
  @Exclude() relPlan: Plan;

  constructor(partial: Partial<PlanEntitlement>) {
    Object.assign(this, partial);

    if (this.key.startsWith('feature')) this.value = asFeature(this.value);
    else if (this.key.startsWith('limit')) this.value = asLimit(this.value);
    else this.value = undefined;
  }
}

export class PlanEntity {
  id: string;
  key: string;
  public: boolean;
  price: PlanPrice;
  createdAt: Date;
  updatedAt: Date;

  entitlements: List<PlanEntitlementEntity>;

  @Exclude() linkedEntitlements?: List<PlanEntitlement>;
  @Exclude() linkedOrganizations?: List<Organization>;
  @Exclude() monthlyPriceCents: number;
  @Exclude() yearlyPriceCents: number;

  constructor(partial: Partial<PlanEntity>) {
    Object.assign(this, partial);

    this.price = new PlanPrice(this.monthlyPriceCents, this.yearlyPriceCents);
    this.entitlements =
      this.linkedEntitlements?.map((e) => new PlanEntitlementEntity(e)) ?? [];
  }
}
