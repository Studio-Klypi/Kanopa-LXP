import { EntitlementKey } from '@prisma/client';

export default [
  {
    key: 'Core',
    public: true,
    monthlyPriceCents: 6900,
    yearlyPriceCents: 69600,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 50,
      },
      {
        key: EntitlementKey.feature_store,
        value: true,
      },
      {
        key: EntitlementKey.limit_storeCommissionRate,
        value: 10,
      },
    ],
  },
  {
    key: 'Pro',
    public: true,
    monthlyPriceCents: 14900,
    yearlyPriceCents: 148800,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 100,
      },
      {
        key: EntitlementKey.feature_store,
        value: true,
      },
      {
        key: EntitlementKey.feature_qualiopi,
        value: true,
      },
      {
        key: EntitlementKey.feature_customLrs,
        value: true,
      },
      {
        key: EntitlementKey.limit_storeCommissionRate,
        value: 5,
      },
    ],
  },
  {
    key: 'Scale',
    public: true,
    monthlyPriceCents: 29900,
    yearlyPriceCents: 298800,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 250,
      },
      {
        key: EntitlementKey.feature_store,
        value: true,
      },
      {
        key: EntitlementKey.feature_qualiopi,
        value: true,
      },
      {
        key: EntitlementKey.feature_customLrs,
        value: true,
      },
      {
        key: EntitlementKey.feature_customDomain,
        value: true,
      },
      {
        key: EntitlementKey.feature_customSmtp,
        value: true,
      },
      {
        key: EntitlementKey.limit_storeCommissionRate,
        value: 3,
      },
    ],
  },
];
