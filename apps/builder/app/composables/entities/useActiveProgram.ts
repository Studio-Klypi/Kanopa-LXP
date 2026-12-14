import { StringUtils } from '@kanopa/types';

export default function useActiveProgram() {
  const { program } = storeToRefs(useProgram());
  if (!program.value)
    useExternalNavigation(
      `${StringUtils.replace(useRuntimeConfig().public.apps.admin, { alias: useActiveOrganization().value.alias })}/programs`,
    );
  return computed(() => program.value!);
}
