import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware(() => {
  const store = useAuth();
  const { user } = storeToRefs(store);

  if (!user.value) return;

  const { organization } = storeToRefs(useOrganization());
  if (organization.value)
    useExternalNavigation(
      StringUtils.replace(useRuntimeConfig().public.apps.learner, {
        alias: organization.value.alias,
      }),
    );
  else if (user.value.organizations.length === 1)
    useExternalNavigation(
      StringUtils.replace(useRuntimeConfig().public.apps.learner, {
        alias: user.value.organizations[0]!.alias,
      }),
    );
  else
    useExternalNavigation(
      useRuntimeConfig().public.apps.learner.replace('{alias}.', ''),
    );
});
