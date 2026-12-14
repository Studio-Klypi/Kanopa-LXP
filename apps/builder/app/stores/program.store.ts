import {
  initialState,
  type ProgramState,
} from '~/types/states/program.state.ts';
import type { ApiResponse, Program } from '@kanopa/types';

export const useProgram = defineStore('program', {
  state: (): ProgramState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
  },
  actions: {
    async load(id: string) {
      if (this.program?.id === id) return;
      if (this.loading.entity) this.controller?.abort();
      this.loading.entity = true;
      this.controller = new AbortController();

      try {
        const response = await $fetch<ApiResponse<Program>>(
          `${this.apiUrl}/programs/builder/${id}`,
          {
            ...useApiOptions({
              signal: this.controller.signal,
            }),
          },
        );

        this.program = response.data;
      }
      catch {
        /* empty */
      }
      finally {
        this.loading.entity = false;
      }
    },
  },
});
