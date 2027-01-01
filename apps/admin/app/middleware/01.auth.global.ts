import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware(() => {
  const store = useAuth();
  const { user, organization } = storeToRefs(store);
  const alias = useSubdomain();

  if (!user.value) {
    const login = useRuntimeConfig().public.apps.auth.login;

    if (alias.value)
      useExternalNavigation(StringUtils.replace(login, { alias: alias.value }));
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
