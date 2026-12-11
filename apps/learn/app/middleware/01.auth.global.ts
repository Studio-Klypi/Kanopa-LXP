import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware(() => {
  const { user, organization } = storeToRefs(useAuth());
  if (user.value) return;

  if (organization.value)
    useExternalNavigation(
      StringUtils.replace(useRuntimeConfig().public.apps.auth.login, {
        alias: organization.value.alias,
      }),
    );
  else
    useExternalNavigation(
      useRuntimeConfig().public.apps.auth.login.replace('{alias}.', ''),
    );
});
