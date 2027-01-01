import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware((to) => {
  const { organization } = storeToRefs(useAuth());
  const user = useActiveUser();
  const currentAlias = useSubdomain();

  if (to.path === '/organizations' && organization.value)
    return navigateTo('/');
  if (organization.value) return;

  if (to.path !== '/organizations/new' && !to.path.includes('/account')) {
    if (!user.value.organizations.length)
      return navigateTo('/organizations/new');
    if (user.value.organizations.length === 1) {
      const alias = user.value.organizations[0]!.alias;
      if (currentAlias.value === alias) return;
      useExternalNavigation(
        StringUtils.replace(useRuntimeConfig().public.apps.learn, { alias }),
      );
      return abortNavigation();
    }
  }
});
