import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware(() => {
  const store = useAuth();
  const { user, organization } = storeToRefs(store);

  if (!user.value) {
    const login = useRuntimeConfig().public.apps.login;

    if (organization.value)
      useExternalNavigation(
        StringUtils.replace(login, { alias: organization.value.alias }),
      );
    else useExternalNavigation(login.replace('{alias}.', ''));
    return abortNavigation();
  }
  if (!organization.value) {
    useExternalNavigation(
      useRuntimeConfig().public.apps.learn.replace('{alias}.', ''),
    );
    return abortNavigation();
  }
});
