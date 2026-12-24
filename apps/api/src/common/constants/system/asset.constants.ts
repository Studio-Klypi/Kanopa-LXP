import { Prisma } from '@prisma/client';

export const ASSET_INCLUDES = {
  relUploader: {
    include: {
      linkedPreferences: true,
    },
  },
} satisfies Prisma.AssetInclude;
