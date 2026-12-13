import {
  initialState,
  type ProgramsState,
} from '~/types/states/programs.state.ts';
import {
  type ApiResponse,
  type List,
  type Program,
  StringUtils,
  TranslationUtils,
} from '@kanopa/types';
import type { ProgramPayload } from '~/types/forms/programs/program.form.ts';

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

    async create(payload: ProgramPayload): Promise<boolean> {
      if (this.loading.create) return false;
      this.loading.create = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Program>>(
          `${this.apiUrl}/programs/details`,
          {
            method: 'POST',
            ...useApiOptions({
              body: {
                title: TranslationUtils.buildTranslation(payload.title),
                description: TranslationUtils.buildTranslation(
                  payload.description,
                ),
              },
            }),
          },
        );

        const program = response.data;
        this.programs.push(program);
        useExternalNavigation(
          StringUtils.replace(useRuntimeConfig().public.apps.builder, {
            alias: useActiveOrganization().value.alias,
            program: program.id,
          }),
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.create = false;
      }

      return state;
    },
    async save(id: string, payload: ProgramPayload): Promise<boolean> {
      if (this.loading.create) return false;
      this.loading.create = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Program>>(
          `${this.apiUrl}/programs/details/${id}`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: {
                title: TranslationUtils.buildTranslation(payload.title),
                description: TranslationUtils.buildTranslation(
                  payload.description,
                ),
              },
            }),
          },
        );

        const program = response.data;
        this.programs = this.programs.map(p =>
          p.id === program.id ? program : p,
        );
        if (this.program?.id === program.id) this.program = program;
      }
      catch {
        state = false;
      }
      finally {
        this.loading.create = false;
      }

      return state;
    },
  },
});
