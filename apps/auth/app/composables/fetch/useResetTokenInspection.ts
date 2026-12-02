export default function useResetTokenInspection(token?: string) {
  const apiUrl = useRuntimeConfig().public.api.url;
  const loading = ref<boolean>(true);
  const record = ref<{ email: string } | undefined>();
  const error = ref<'internal' | 'expired' | 'used' | undefined>();

  onMounted(async () => {
    try {
      const response = await $fetch<{
        valid: boolean;
        email?: string;
        reason?: 'invalid' | 'expired' | 'used';
      }>(`${apiUrl}/auth/token/inspect/${token}`, {
        ...useApiOptions({
          query: {
            p: 'passwordReset',
          },
        }),
      });

      if (response.reason)
        error.value = response.reason === 'invalid' ? 'internal' : response.reason;
      if (response.email)
        record.value = { email: response.email };
    }
    catch (e) {
      console.error(e);
      error.value = 'internal';
      record.value = undefined;
    }
    finally {
      loading.value = false;
    }
  });

  return { loading, record, error };
}
