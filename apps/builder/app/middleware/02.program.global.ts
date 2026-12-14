import { StringUtils } from '@kanopa/types';

export default defineNuxtRouteMiddleware(async (to) => {
  const store = useProgram();
  const { program } = storeToRefs(store);
  const programId = to.params.programId as string;

  if (program.value && program.value.id === programId) return;
  console.log('no program stored or different id');

  await store.load(programId);

  if (!program.value) {
    useExternalNavigation(
      `${StringUtils.replace(useRuntimeConfig().public.apps.admin, { alias: useActiveOrganization().value.alias })}/programs`,
    );
    return abortNavigation();
  }
});
