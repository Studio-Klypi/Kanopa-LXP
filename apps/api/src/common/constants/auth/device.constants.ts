import { USER_INCLUDES } from './user.constants';

export const DEFAULT_TIMEZONE = 'Europe/Paris';
export const DEVICE_FINGERPRINT_KEY = 'kanopa-device';
export const DEVICE_INCLUDES = {
  relUser: {
    include: {
      ...USER_INCLUDES,
    },
  },
} as const;
