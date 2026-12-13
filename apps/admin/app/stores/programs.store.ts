import {
  initialState,
  type ProgramsState,
} from '~/types/states/programs.state.ts';
import type { ApiResponse, List, Program } from '@kanopa/types';

export const usePrograms = defineStore('programs', {
  state: (): ProgramsState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,
    translate: () => useNuxtApp().$i18n.t,
  },
  actions: {
    async list() {
      if (this.loading.list) this.listController?.abort();
      this.loading.list = true;
      this.listController = new AbortController();

      try {
        const response = await $fetch<ApiResponse<List<Program>>>(
          `${this.apiUrl}/programs/details`,
          {
            ...useApiOptions({
              signal: this.listController.signal,
            }),
          },
        );

        this.programs = response.data;
      }
      catch {
        /* empty */
      }
      finally {
        this.loading.list = false;
      }
    },
    async get(id: string) {
      if (this.loading.specimen || this.program?.id === id) return;
      this.loading.specimen = true;

      try {
        const response = await $fetch<ApiResponse<Program>>(
          `${this.apiUrl}/programs/details/${id}`,
          {
            ...useApiOptions(),
          },
        );

        this.program = response.data;
      }
      catch {
        /* empty */
      }
      finally {
        this.loading.specimen = false;
      }
    },
  },
});
