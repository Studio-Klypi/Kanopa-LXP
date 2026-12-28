export default defineNuxtRouteMiddleware(async () => {
  const store = useAuth();
  const { organization } = storeToRefs(store);

  if (organization.value) return;
  await store.recoverOrganization();
});
