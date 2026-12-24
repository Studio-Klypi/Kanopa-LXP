import {
  initialState,
  type ProgramState,
} from '~/types/states/program.state.ts';
import type {
  ApiResponse,
  Content,
  Program,
  ProgramVersion,
  Section,
  SectionType,
  Stage,
} from '@kanopa/types';
import { Language } from '@kanopa/types';
import type { CreateStagePayload } from '~/types/forms/stages/create-stage.form.ts';
import type { UpdateStagePayload } from '~/types/forms/stages/update-stage.form.ts';
import type { CreateContentPayload } from '~/types/forms/contents/create-content.form.ts';
import type { UpdateContentPayload } from '~/types/forms/contents/update-content.form.ts';
import type { TextConfigPayload } from '~/types/forms/sections/config/text-config.form';
import type { TimelineConfigPayload } from '~/types/forms/sections/config/timeline-config.form.ts';
import type { CarouselConfigPayload } from '~/types/forms/sections/config/carousel-config.form.ts';
import type { VideoConfigPayload } from '~/types/forms/sections/config/video-config.form.ts';
import type { LinkConfigPayload } from '~/types/forms/sections/config/link-config.form.ts';
import type { SectionPayload } from '~/types/forms/sections/section-config.form.ts';
import type { UploadConfigPayload } from '~/types/forms/sections/config/upload-config.form.ts';
import type { UploadConfigExtPayload } from '~/types/forms/sections/extended-config/upload-config.ext.form.ts';
import type { CarouselConfigExtPayload } from '~/types/forms/sections/extended-config/carousel-config.ext.form.ts';
import type { TimelineConfigExtPayload } from '~/types/forms/sections/extended-config/timeline-config.ext.form.ts';
import type { LinkConfigExtPayload } from '~/types/forms/sections/extended-config/link-config.ext.form.ts';
import type { TaskListConfigPayload } from '~/types/forms/sections/config/tasklist-config.form.ts';
import type { QuizConfigPayload } from '~/types/forms/sections/config/quiz-config.form.ts';
import type { QuizConfigExtPayload } from '~/types/forms/sections/extended-config/quiz-config.ext.form.ts';
import type { FormConfigPayload } from '~/types/forms/sections/config/form-config.form.ts';
import type { FormConfigExtPayload } from '~/types/forms/sections/extended-config/form-config.ext.form.ts';
import type { MissingTranslationNode } from '~/utils/translations.ts';

export const useProgram = defineStore('program', {
  state: (): ProgramState => ({ ...initialState }),
  getters: {
    apiUrl: () => useRuntimeConfig().public.api.url,

    completeLanguages: (state): Language[] => {
      if (!state.program) return [];

      const translations = collectTranslations(state.program);
      return Object.values(Language).filter(lang =>
        translations.every(translation => isFilled(translation[lang])),
      );
    },
    partialLanguages: (state): Language[] => {
      if (!state.program) return [];

      const translations = collectTranslations(state.program);
      return Object.values(Language).filter((lang) => {
        const filled = translations.filter(translation =>
          isFilled(translation[lang]),
        ).length;
        return filled > 0 && filled < translations.length;
      });
    },
    missingTranslations: (state) => {
      return (lang: Language): MissingTranslationNode[] => {
        if (!state.program) return [];
        return collectMissingTranslations(state.program, lang);
      };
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
              body: { ...payload, title: normalizeTranslation(payload.title) },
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
              body: { ...payload, title: normalizeTranslation(payload.title) },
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

    // contents
    async createContent(stageId: string, payload: CreateContentPayload) {
      if (this.loading.create.content || !this.program) return false;
      this.loading.create.content = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Content>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents`,
          {
            method: 'POST',
            ...useApiOptions({
              body: payload,
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          stage =>
            stage.id === stageId
              ? {
                  ...stage,
                  contents: [...stage.contents, response.data].sort(
                    (a, b) => a.position - b.position,
                  ),
                }
              : stage,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.create.content = false;
      }

      return state;
    },
    async updateContent(
      stageId: string,
      contentId: string,
      payload: UpdateContentPayload,
    ) {
      if (this.loading.save.content || !this.program) return false;
      this.loading.save.content = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Content>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: payload,
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          stage =>
            stage.id === stageId
              ? {
                  ...stage,
                  contents: stage.contents.map(content =>
                    content.id === response.data.id ? response.data : content,
                  ),
                }
              : stage,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.content = false;
      }

      return state;
    },

    // sections
    async createSection(stageId: string, contentId: string, type: SectionType) {
      if (this.loading.create.section || !this.program) return false;
      this.loading.create.section = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Section>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/sections`,
          {
            method: 'POST',
            ...useApiOptions({
              body: {
                type,
              },
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s =>
            s.id === stageId
              ? {
                  ...s,
                  contents: s.contents.map(c =>
                    c.id === contentId
                      ? {
                          ...c,
                          sections: [...c.sections, response.data].sort(
                            (a, b) => a.position - b.position,
                          ),
                        }
                      : c,
                  ),
                }
              : s,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.create.section = false;
      }

      return state;
    },
    async updateSection(
      stageId: string,
      contentId: string,
      sectionId: string,
      payload: SectionPayload,
    ) {
      if (this.loading.save.section.includes(sectionId) || !this.program)
        return false;
      this.loading.save.section.push(sectionId);
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Section>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/sections/${sectionId}`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: normalizeTranslations(payload),
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s =>
            s.id === stageId
              ? {
                  ...s,
                  contents: s.contents.map(c =>
                    c.id === contentId
                      ? {
                          ...c,
                          sections: c.sections.map(sec =>
                            sec.id === response.data.id ? response.data : sec,
                          ),
                        }
                      : c,
                  ),
                }
              : s,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.section.splice(
          this.loading.save.section.indexOf(sectionId),
          1,
        );
      }

      return state;
    },
    async updateSectionConfig(
      stageId: string,
      contentId: string,
      sectionId: string,
      config:
        | TextConfigPayload
        | TimelineConfigPayload
        | CarouselConfigPayload
        | VideoConfigPayload
        | LinkConfigPayload
        | UploadConfigPayload
        | TaskListConfigPayload
        | QuizConfigPayload
        | FormConfigPayload
        // extended configs
        | LinkConfigExtPayload
        | TimelineConfigExtPayload
        | CarouselConfigExtPayload
        | UploadConfigExtPayload
        | QuizConfigExtPayload
        | FormConfigExtPayload,
    ) {
      if (this.loading.save.section.includes(sectionId) || !this.program)
        return false;
      this.loading.save.section.push(sectionId);
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Section>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/sections/${sectionId}/config`,
          {
            method: 'PUT',
            ...useApiOptions({
              body: normalizeTranslations(config),
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s =>
            s.id === stageId
              ? {
                  ...s,
                  contents: s.contents.map(c =>
                    c.id === contentId
                      ? {
                          ...c,
                          sections: c.sections.map(sec =>
                            sec.id === sectionId ? response.data : sec,
                          ),
                        }
                      : c,
                  ),
                }
              : s,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.section.splice(
          this.loading.save.section.indexOf(sectionId),
          1,
        );
      }

      return state;
    },
    async deleteSection(stageId: string, contentId: string, sectionId: string) {
      if (this.loading.delete.section.includes(sectionId) || !this.program)
        return false;
      this.loading.delete.section.push(sectionId);
      let state = true;

      try {
        await $fetch(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/sections/${sectionId}`,
          {
            method: 'DELETE',
            ...useApiOptions(),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s =>
            s.id === stageId
              ? {
                  ...s,
                  contents: s.contents.map(c =>
                    c.id === contentId
                      ? {
                          ...c,
                          sections: c.sections.filter(
                            sec => sec.id !== sectionId,
                          ),
                        }
                      : c,
                  ),
                }
              : s,
        );
      }
      catch {
        state = false;
      }
      finally {
        this.loading.delete.section.splice(
          this.loading.delete.section.indexOf(sectionId),
          1,
        );
      }

      return state;
    },

    async updateCover(coverId: string | null) {
      if (this.loading.save.cover || !this.program) return false;
      this.loading.save.cover = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Program>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/cover`,
          {
            method: 'PUT',
            ...useApiOptions({ body: { coverId } }),
          },
        );

        this.program.cover = response.data.cover;
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.cover = false;
      }

      return state;
    },
  },
});
