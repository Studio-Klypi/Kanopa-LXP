export default defineNuxtRouteMiddleware(async (to) => {
  const hostname = window.location.host;
  const alias = hostname.split('.')[0];
  console.log(alias);
  if (!alias || ['localhost', 'kanopa', 'staging'].some(p => alias.startsWith(p))) return;

  const store = useOrganization();
  const { organization } = storeToRefs(store);
  if (organization.value?.alias === alias) return;

  await store.recover(alias);
  if (!organization.value) {
    window.location.href = `${window.location.protocol}//${hostname.replace(`${alias}.`, '')}${to.path}`;
    return;
  }
});
