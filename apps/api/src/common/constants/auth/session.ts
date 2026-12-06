import 'dotenv/config';

export const AUTH_COOKIE_NAME =
  process.env.ENVIRONMENT === 'staging'
    ? 'staging-kanopa-sid'
    : process.env.ENVIRONMENT === 'development'
      ? 'dev-kanopa-sid'
      : 'kanopa-sid';
