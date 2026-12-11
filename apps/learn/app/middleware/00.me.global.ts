export default defineNuxtRouteMiddleware(async () => {
  const store = useAuth();
  const { user } = storeToRefs(store);

  if (user.value) return;

  await store.recoverUser();
});
