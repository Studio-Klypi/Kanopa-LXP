import { List, Nullable } from "../../objects/object.js";
import { Translation } from "../translation.js";

export enum EntitlementKey {
  Qualiopi = "feature_qualiopi",
  Store = "feature_store",
  CustomDomain = "feature_customDomain",
  CustomSmtp = "feature_customSmtp",
  CustomLrs = "feature_customLrs",

  MaxActiveLearners = "limit_maxActiveLearners",
  MaxPowerUsers = "limit_maxPowerUsers",
  StorageQuotaMb = "limit_storageQuotaMb",
  StorageMaxFileMb = "limit_storageMaxFileMb",

  StoreCommissionRate = "value_storeCommissionRate",
}

export interface Plan {
  id: string;
  key: string;
  public: boolean;
  name: Translation;
  description: Translation;
  price: {
    monthlyCents: number;
    yearlyCents: number;
    yearMonthlyCents: number;
  };
  createdAt: Date;
  updatedAt: Date;

  entitlements: List<PlanEntitlement>;
}

export interface PlanEntitlement {
  key: EntitlementKey;
  value: unknown;
}

export interface OrganizationEntitlementOverride {
  key: EntitlementKey;
  value: unknown;
  expiresAt: Nullable<Date>;
  reason: Nullable<string>;
  createdAt: Date;
}
