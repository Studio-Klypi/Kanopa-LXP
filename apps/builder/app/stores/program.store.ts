import {
  initialState,
  type ProgramState,
} from '~/types/states/program.state.ts';
import type {
  ApiResponse,
  Language,
  Program,
  ProgramVersion,
  Stage,
  Translation,
} from '@kanopa/types';
import type { CreateStagePayload } from '~/types/forms/stages/create-stage.form.ts';
import type { UpdateStagePayload } from '~/types/forms/stages/update-stage.form.ts';

function isFilled(value?: string | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function collectTranslations(
  program: Program & { draftVersion: ProgramVersion },
): Translation[] {
  const translations: Translation[] = [program.title, program.description];

  for (const stage of program.draftVersion.stages) {
    translations.push(stage.title);

    for (const content of stage.contents) {
      translations.push(content.title);

      for (const section of content.sections) {
        if (section.title) translations.push(section.title);
      }
    }
  }

  return translations;
}

export const useProgram = defineStore('program', {
  state: (): ProgramState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,

    completeLanguages: (state): Language[] => {
      if (!state.program) return [];

      const translations = collectTranslations(state.program);
      return state.program.draftVersion.languages.filter(lang =>
        translations.every(translation => isFilled(translation[lang])),
      );
    },

    partialLanguages: (state): Language[] => {
      if (!state.program) return [];

      const translations = collectTranslations(state.program);
      return state.program.draftVersion.languages.filter((lang) => {
        const filled = translations.filter(translation =>
          isFilled(translation[lang]),
        ).length;
        return filled > 0 && filled < translations.length;
      });
    },
  },
  actions: {
    async load(id: string) {
      if (this.program?.id === id) return;
      if (this.loading.entity) this.controller?.abort();
      this.loading.entity = true;
      this.controller = new AbortController();

      try {
        const response = await $fetch<
          ApiResponse<Program & { draftVersion: ProgramVersion }>
        >(`${this.apiUrl}/programs/builder/${id}`, {
          ...useApiOptions({
            signal: this.controller.signal,
          }),
        });

        this.program = response.data;
        this.lang = useActiveOrganization().value.defaultLanguage;
      }
      catch {
        /* empty */
      }
      finally {
        this.loading.entity = false;
      }
    },

    // stages
    async createStage(payload: CreateStagePayload) {
      if (this.loading.create.stage || !this.program) return false;
      this.loading.create.stage = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Stage>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages`,
          {
            method: 'POST',
            ...useApiOptions({
              body: payload,
            }),
          },
        );

        this.program.draftVersion.stages = [
          ...this.program.draftVersion.stages,
          response.data,
        ].sort((a, b) => a.position - b.position);
      }
      catch {
        state = false;
      }
      finally {
        this.loading.create.stage = false;
      }

      return state;
    },
    async updateStage(id: string, payload: UpdateStagePayload) {
      if (this.loading.save.stage || !this.program) return false;
      this.loading.save.stage = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Stage>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${id}`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: payload,
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s => (s.id === response.data.id ? response.data : s),
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.stage = false;
      }

      return state;
    },
  },
});
