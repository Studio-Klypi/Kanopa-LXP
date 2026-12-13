import { Prisma } from '@prisma/client';

export const UNLOCK_CONDITIONS_INCLUDES = {
  relContent: true,
  relStage: true,
  relRequiredContent: true,
  relRequiredStage: true,
} satisfies Prisma.UnlockConditionInclude;
