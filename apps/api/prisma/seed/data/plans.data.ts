import { EntitlementKey, Language } from '@prisma/client';

export default [
  {
    key: 'core',
    public: true,
    name: {
      [Language.fr]: 'Core',
    },
    description: {
      [Language.fr]:
        'Pour le formateur indépendant ou la petite structure qui lance ses premières formations en ligne. Jusqu’à 50 apprenants actifs.',
    },
    monthlyPriceCents: 6900,
    yearlyPriceCents: 69600,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 50,
      },
      {
        key: EntitlementKey.limit_maxPowerUsers,
        value: 2,
      },
      {
        key: EntitlementKey.feature_store,
        value: true,
      },
      {
        key: EntitlementKey.value_storeCommissionRate,
        value: 10,
      },
      {
        key: EntitlementKey.limit_storageQuotaMb,
        value: 20480,
      },
      {
        key: EntitlementKey.limit_storageMaxFileMb,
        value: 100,
      },
    ],
  },
  {
    key: 'pro',
    public: true,
    name: {
      [Language.fr]: 'Pro',
    },
    description: {
      [Language.fr]:
        'Pour l’organisme de formation certifié Qualiopi ou en cours de certification : parcours, preuves et audit intégrés. Jusqu’à 100 apprenants actifs.',
    },
    monthlyPriceCents: 14900,
    yearlyPriceCents: 148800,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 100,
      },
      {
        key: EntitlementKey.limit_maxPowerUsers,
        value: 5,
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
        key: EntitlementKey.value_storeCommissionRate,
        value: 5,
      },
      {
        key: EntitlementKey.limit_storageQuotaMb,
        value: 102400,
      },
      {
        key: EntitlementKey.limit_storageMaxFileMb,
        value: 500,
      },
    ],
  },
  {
    key: 'Scale',
    public: true,
    name: {
      [Language.fr]: 'Scale',
    },
    description: {
      [Language.fr]:
        'Pour l’organisme qui grandit et veut sa marque de bout en bout : domaine personnalisé et e-mails envoyés depuis votre propre serveur. Jusqu’à 250 apprenants actifs.',
    },
    monthlyPriceCents: 29900,
    yearlyPriceCents: 298800,
    entitlements: [
      {
        key: EntitlementKey.limit_maxActiveLearners,
        value: 250,
      },
      {
        key: EntitlementKey.limit_maxPowerUsers,
        value: 10,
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
        key: EntitlementKey.value_storeCommissionRate,
        value: 3,
      },
      {
        key: EntitlementKey.limit_storageQuotaMb,
        value: 512000,
      },
      {
        key: EntitlementKey.limit_storageMaxFileMb,
        value: 2048,
      },
    ],
  },
];
