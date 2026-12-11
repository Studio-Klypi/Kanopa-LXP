export default function useSignupTokenInspection(token: string) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const loading = ref<boolean>(true);
  const record = ref<{ email: string; firstName: string; lastName: string } | undefined>();
  const error = ref<'expired' | 'used' | 'internal' | undefined>();

  onMounted(async () => {
    try {
      const response = await $fetch<{
        valid: boolean;
        reason?: 'invalid' | 'expired' | 'used';
        email?: string;
        firstName?: string;
        lastName?: string;
      }>(`${apiUrl}/auth/token/inspect/${token}`, {
        ...useApiOptions({
          query: {
            p: 'signup',
          },
        }),
      });

      if (response.valid) record.value = {
        email: response.email!,
        firstName: response.firstName!,
        lastName: response.lastName!,
      };

      error.value = response.reason === 'invalid' ? 'internal' : response.reason!;
    }
    catch (e) {
      console.error(e);
      error.value = 'internal';
    }
    finally {
      loading.value = false;
    }
  });

  return {
    loading,
    record,
    error,
  };
}
