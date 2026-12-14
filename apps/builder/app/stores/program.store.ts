import {
  initialState,
  type ProgramState,
} from '~/types/states/program.state.ts';
import type {
  ApiResponse,
  Content,
  Language,
  Program,
  ProgramVersion,
  Section,
  Stage,
  Translation,
} from '@kanopa/types';
import { SectionType } from '@kanopa/types';
import type { CreateStagePayload } from '~/types/forms/stages/create-stage.form.ts';
import type { UpdateStagePayload } from '~/types/forms/stages/update-stage.form.ts';
import type { CreateContentPayload } from '~/types/forms/contents/create-content.form.ts';
import type { UpdateContentPayload } from '~/types/forms/contents/update-content.form.ts';

function isFilled(value?: string | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

// keeps the API payload consistent with the completeness check: an empty string is a missing translation
function normalizeTranslation(translation: Translation): Translation {
  return Object.fromEntries(
    Object.entries(translation).map(([lang, value]) => [
      lang,
      isFilled(value) ? value : null,
    ]),
  ) as Translation;
}

// og* fields on SectionLink are fetched server-side from the target URL, not authored content
function collectSectionTranslations(section: Section): Translation[] {
  const translations: Translation[] = [];
  if (section.title) translations.push(section.title);

  switch (section.type) {
    case SectionType.Text:
      translations.push(section.config.body);
      break;

    case SectionType.Carousel:
      for (const slide of section.config.slides) {
        if (slide.alt) translations.push(slide.alt);
        if (slide.title) translations.push(slide.title);
        if (slide.body) translations.push(slide.body);
      }
      break;

    case SectionType.File:
      if (section.config.label) translations.push(section.config.label);
      if (section.config.description)
        translations.push(section.config.description);
      break;

    case SectionType.Form:
      if (section.config.intro) translations.push(section.config.intro);
      for (const page of section.config.pages) {
        if (page.title) translations.push(page.title);
        if (page.description) translations.push(page.description);

        for (const field of page.fields) {
          translations.push(field.label);
          if (field.help) translations.push(field.help);
          if (field.scaleMinLabel) translations.push(field.scaleMinLabel);
          if (field.scaleMaxLabel) translations.push(field.scaleMaxLabel);

          for (const option of field.options) {
            translations.push(option.label);
          }
        }
      }
      break;

    case SectionType.Image:
      if (section.config.alt) translations.push(section.config.alt);
      if (section.config.caption) translations.push(section.config.caption);
      break;

    case SectionType.Link:
      if (section.config.label) translations.push(section.config.label);
      if (section.config.description)
        translations.push(section.config.description);
      if (section.config.urlByLang) translations.push(section.config.urlByLang);
      break;

    case SectionType.Quiz:
      if (section.config.intro) translations.push(section.config.intro);
      for (const question of section.config.questions) {
        translations.push(question.prompt);
        if (question.explanation) translations.push(question.explanation);
        if (question.imageAlt) translations.push(question.imageAlt);

        for (const option of question.options) {
          translations.push(option.label);
        }
      }
      break;

    case SectionType.TaskList:
      for (const task of section.config.tasks) {
        translations.push(task.label);
        if (task.description) translations.push(task.description);
      }
      break;

    case SectionType.Timeline:
      for (const item of section.config.items) {
        translations.push(item.label);
        translations.push(item.title);
        if (item.body) translations.push(item.body);
        if (item.imageAlt) translations.push(item.imageAlt);
      }
      break;

    case SectionType.Upload:
      translations.push(section.config.instructions);
      break;

    case SectionType.Video:
      if (section.config.transcript)
        translations.push(section.config.transcript);
      if (section.config.title) translations.push(section.config.title);
      break;
  }

  return translations;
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
        translations.push(...collectSectionTranslations(section));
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
  },
});
