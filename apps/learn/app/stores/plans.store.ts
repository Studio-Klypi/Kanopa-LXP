import { initialState, type PlansState } from '~/types/states/plans.state.ts';
import type { ApiResponse, List, Plan } from '@kanopa/types';

export const usePlans = defineStore('plans', {
  state: (): PlansState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
  },
  actions: {
    async load() {
      if (this.loading.list) this.controllers.list?.abort();
      this.loading.list = true;
      this.controllers.list = new AbortController();

      try {
        const response = await $fetch<ApiResponse<List<Plan>>>(
          `${this.apiUrl}/billing/plans/public`,
          {
            ...useApiOptions({
              signal: this.controllers.list.signal,
            }),
          },
        );

        this.plans = response.data;
      }
      catch (e) {
        console.error(e);
      }
      finally {
        this.loading.list = false;
      }
    },
  },
});
