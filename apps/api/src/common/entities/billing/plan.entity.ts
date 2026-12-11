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
import { TranslationEntity } from '../translation.entity';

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
  @ApiProperty() id: string;
  @ApiProperty() key: string;
  @ApiProperty({ type: TranslationEntity }) name: TranslationEntity;
  @ApiProperty({ type: TranslationEntity }) description: TranslationEntity;
  @ApiProperty() public: boolean;
  @ApiProperty({ type: PlanPrice }) price: PlanPrice;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: PlanEntitlementEntity, isArray: true })
  entitlements: List<PlanEntitlementEntity>;

  @Exclude() linkedEntitlements?: List<PlanEntitlement>;
  @Exclude() linkedOrganizations?: List<Organization>;
  @Exclude() monthlyPriceCents: number;
  @Exclude() yearlyPriceCents: number;

  constructor(
    partial: Prisma.PlanGetPayload<{
      include: {
        linkedEntitlements: true;
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.name = new TranslationEntity(partial.name);
    this.description = new TranslationEntity(partial.description);

    this.price = new PlanPrice(this.monthlyPriceCents, this.yearlyPriceCents);
    this.entitlements =
      this.linkedEntitlements?.map((e) => new PlanEntitlementEntity(e)) ?? [];
  }
}
