import type { ApiResponse, App, Nullable, User } from '@kanopa/types';

export default function useUserAvatarUpdate(app: App) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const subdomain = useSubdomain();

  const loading = ref<boolean>(false);

  async function send(avatarAssetId: Nullable<string>): Promise<Nullable<User>> {
    if (loading.value) return null;
    loading.value = true;

    let user: Nullable<User> = null;

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiUrl}/auth/save/avatar`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'x-app': app,
            ...(subdomain.value && { 'x-organization': subdomain.value }),
          },
          body: {
            avatarAssetId,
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
