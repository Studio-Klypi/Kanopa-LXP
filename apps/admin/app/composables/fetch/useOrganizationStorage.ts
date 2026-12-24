import type { ApiResponse, OrganizationStorageSummary } from '@kanopa/types';

export default function useOrganizationStorage() {
  const apiUrl = useRuntimeConfig().public.api.url;

  const loading = ref<boolean>(false);
  const storage = ref<OrganizationStorageSummary | null>(null);

  async function load() {
    loading.value = true;

    try {
      const response = await $fetch<ApiResponse<OrganizationStorageSummary>>(
        `${apiUrl}/organizations/storage`,
        {
          ...useApiOptions(),
        },
      );

      storage.value = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      loading.value = false;
    }
  }

  onMounted(load);

  return { loading, storage, load };
}
