import type { ApiResponse, App, Nullable, User } from '@kanopa/types';
import type { ProfilePayload } from '~/types/forms/account/settings/update-profile.form.ts';

export default function useUserProfileUpdate(app: App) {
  const loading = ref<boolean>(false);
  const subdomain = useSubdomain();
  const apiUrl = useRuntimeConfig().public.api.url;

  async function send(payload: ProfilePayload): Promise<Nullable<User>> {
    if (loading.value) return null;
    loading.value = true;

    let user: Nullable<User> = null;

    try {
      const response = await $fetch<ApiResponse<User>>(`${apiUrl}/auth/save`, {
        method: 'PUT',
        headers: {
          'x-app': app as string,
          ...(subdomain.value && { 'x-organization': subdomain.value }),
        },
        body: {
          ...payload,
        },
        credentials: 'include',
      });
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
