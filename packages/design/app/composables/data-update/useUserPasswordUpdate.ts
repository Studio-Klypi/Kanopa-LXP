import type { ApiResponse, App, User } from '@kanopa/types';
import type { PasswordPayload } from '~/types/forms/account/settings/update-password.form.ts';

export default function useUserPasswordUpdate(app: App) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const subdomain = useSubdomain();
  const loading = ref<boolean>(false);

  async function send(payload: PasswordPayload) {
    if (loading.value) return null;
    loading.value = true;

    let user = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/password`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            current: payload.current,
            new: payload.confirm,
            logout: payload.logout,
          },
        },
      );

      user = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      loading.value = false;
    }

    return user;
  }

  return { loading, send };
}
