const NEED_AUTHENTICATION = ['/organization', '/verify'];
const NEED_LOGOUT = ['/login', '/register', '/password', '/finalize'];

export default defineNuxtRouteMiddleware((to) => {
  const store = useAuth();
  const { user } = storeToRefs(store);

  if (NEED_AUTHENTICATION.some(p => to.path.startsWith(p)) && !user.value) return navigateTo('/login');
  if (NEED_LOGOUT.some(p => to.path.startsWith(p)) && user.value) return navigateTo('/organization/new');
});
