import {
  EntitlementKey,
  Language,
  Organization,
  OrganizationEntitlementOverride,
  OrganizationRole,
  OrganizationStatus,
  OrganizationType,
  type Prisma,
} from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PlanEntity } from '../billing/plan.entity';
import { asFeature, asLimit } from '../../utils/entitlement.utils';

export class UserOrganizationEntity {
  id: string; // organizationId
  role: OrganizationRole;
  alias: string;
  name: string;
  accentColor: string;

  constructor(
    partial: Prisma.OrganizationMembershipGetPayload<{
      include: {
        relOrganization: true;
      };
    }>,
  ) {
    this.id = partial.organizationId;
    this.role = partial.role;
    this.alias = partial.relOrganization.alias;
    this.name = partial.relOrganization.name;
    this.accentColor = partial.relOrganization.accentColor;
  }
}

export class OrganizationEntitlementOverrideEntity {
  @ApiProperty() key: EntitlementKey;
  @ApiProperty({ type: Object, nullable: true }) value: unknown;
  @ApiProperty({ type: Date, nullable: true }) expiresAt: Nullable<Date>;
  @ApiProperty({ type: String, nullable: true }) reason: Nullable<string>;
  @ApiProperty() createdAt: Date;

  @Exclude() organizationId: string;

  constructor(partial: Partial<OrganizationEntitlementOverride>) {
    Object.assign(this, partial);

    if (this.key.startsWith('feature')) this.value = asFeature(partial.value);
    else if (this.key.startsWith('limit')) this.value = asLimit(partial.value);
    else this.value = undefined;
  }
}

export class OrganizationEntity {
  @ApiProperty() id: string;
  @ApiProperty({ enum: OrganizationType }) type: OrganizationType;
  @ApiProperty({ enum: OrganizationStatus }) status: OrganizationStatus;
  @ApiProperty() alias: string;
  @ApiProperty() name: string;
  @ApiProperty({ example: '#FFFFFF' }) accentColor: string;
  @ApiProperty({ type: String, nullable: true }) legalName: Nullable<string>;
  @ApiProperty({ type: String, nullable: true })
  registrationNumber: Nullable<string>;
  @ApiProperty({ type: String, nullable: true })
  activityDeclarationNumber: Nullable<string>;
  @ApiProperty({ example: 'FR' }) country: string;
  @ApiProperty({ enum: Language }) defaultLanguage: Language;
  @ApiProperty() timezone: string;
  @ApiProperty({ type: Boolean, default: false }) qualiopiCertified: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ type: Date, nullable: true }) deletedAt: Nullable<Date>;

  @ApiProperty({ type: PlanEntity }) plan: PlanEntity;
  @ApiProperty({ type: OrganizationEntitlementOverrideEntity, isArray: true })
  entitlementOverrides: List<OrganizationEntitlementOverrideEntity>;

  @Exclude() planId: string;
  @Exclude() logoKey: Nullable<string>;
  @Exclude() relPlan: Prisma.PlanGetPayload<{
    include: {
      linkedEntitlements: true;
    };
  }>;
  @Exclude() linkedEntitlementsOverride?: List<OrganizationEntitlementOverride>;

  constructor(partial: Partial<OrganizationEntity>) {
    Object.assign(this, partial);

    this.plan = new PlanEntity(this.relPlan);
    this.entitlementOverrides =
      this.linkedEntitlementsOverride?.map(
        (o) => new OrganizationEntitlementOverrideEntity(o),
      ) ?? [];
  }
}

export class OrganizationBrandingEntity {
  @ApiProperty() alias: string;
  @ApiProperty() name: string;
  @ApiProperty() accentColor: string;
  @ApiProperty() signupEnabled: boolean;

  constructor(partial: Organization) {
    this.alias = partial.alias;
    this.name = partial.name;
    this.accentColor = partial.accentColor;
    this.signupEnabled = partial.status === OrganizationStatus.active;
  }
}
