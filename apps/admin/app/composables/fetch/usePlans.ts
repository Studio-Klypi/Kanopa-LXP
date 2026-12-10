import type { ApiResponse, List, Plan } from '@kanopa/types';

export default function usePlans() {
  const apiUrl = useRuntimeConfig().public.api.url;

  const loading = ref<boolean>(false);
  const plans = ref<List<Plan>>([]);
  let controller: AbortController;

  async function load() {
    if (loading.value) controller?.abort();
    loading.value = true;
    controller = new AbortController();

    try {
      const response = await $fetch<ApiResponse<List<Plan>>>(
        `${apiUrl}/billing/plans/public`,
        {
          ...useApiOptions({
            signal: controller.signal,
          }),
        },
      );

      plans.value = response.data;
    }
    catch (e) {
      console.error(e);
    }
    finally {
      loading.value = false;
    }
  }

  onMounted(load);

  return { loading, plans, load };
}
