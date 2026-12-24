import { OrganizationEntitlementOverride, Plan } from "./billing.js";
import { List, Nullable } from "../../objects/object.js";
import { Language, User } from "../auth/user.js";
import { Asset } from "../system/asset.js";

export enum OrganizationType {
  LearningProvider = "learningProvider",
  Company = "company",
  Freelance = "freelance",
}
export enum OrganizationStatus {
  Active = "active",
  Suspended = "suspended",
  ReadOnly = "readOnly",
  Deleted = "deleted",
}
export enum OrganizationRole {
  Administrator = "admin",
  Creator = "creator",
  Trainer = "trainer",
  Support1 = "support_1",
  Support2 = "support_2",
  Analyst = "analyst",
  Learner = "learner",
}
export enum OrganizationMembershipStatus {
  Active = "active",
  Suspended = "suspended",
  Left = "left",
}

export interface UserOrganization {
  id: string;
  role: OrganizationRole;
  alias: string;
  name: string;
  accentColor: string;
  logoUrl: Nullable<string>;
}

export interface OrganizationStatistics {
  usage: {
    users: {
      learners: number;
      power: number;
    };
  };
}

export interface Organization {
  id: string;
  type: OrganizationType;
  status: OrganizationStatus;
  alias: string;
  name: string;
  accentColor: string;
  logo: Nullable<Asset>;
  legalName: Nullable<string>;
  registrationNumber: Nullable<string>;
  activityDeclarationNumber: Nullable<string>;
  country: string;
  defaultLanguage: Language;
  timezone: string;
  qualiopiCertified: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Nullable<Date>;

  plan: Plan;
  entitlementOverrides: List<OrganizationEntitlementOverride>;
  statistics: OrganizationStatistics;
}

export interface OrganizationMembership {
  organizationId: string;
  status: OrganizationMembershipStatus;
  role: OrganizationRole;
  createdAt: Date;
  updatedAt: Date;
  endedAt: Nullable<Date>;

  user: User;
}

export interface OrganizationBranding {
  alias: string;
  name: string;
  accentColor: string;
  signupEnabled: boolean;
}
