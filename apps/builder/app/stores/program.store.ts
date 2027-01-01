import {
  initialState,
  type ProgramState,
} from '~/types/states/program.state.ts';
import type {
  ApiResponse,
  Content,
  Nullable,
  Program,
  ProgramVersion,
  Section,
  SectionType,
  Stage,
  UnlockCondition,
} from '@kanopa/types';
import { Language, UnlockConditionType } from '@kanopa/types';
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

// `moveStage`/`moveContent`/`moveSection` apply their local reorder instantly
// (safe to run concurrently) but each also fires an immediate, undebounced
// PUT against the same position-shifting logic on the backend. Two of those
// in flight together (two quick drags, or the same drag firing twice) race
// at the database: each reads a position that's about to change under the
// other. Chaining the requests themselves — not the local state — through
// one promise per move type keeps them from ever overlapping, without
// slowing down the instant visual reorder.
function createMoveQueue() {
  let queue: Promise<unknown> = Promise.resolve();

  return function serialize<T>(run: () => Promise<T>): Promise<T> {
    const result = queue.then(run, run);
    queue = result.then(
      () => {},
      () => {},
    );
    return result;
  };
}

const serializeStageMove = createMoveQueue();
const serializeContentMove = createMoveQueue();
const serializeSectionMove = createMoveQueue();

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
    async load(id: string, force = false) {
      if (this.program?.id === id && !force) return;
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

    // the section/stage/content/condition endpoints only ever return the entity they
    // just touched, never the parent draft version — so the backend's own updatedAt bump
    // never reaches the client. This approximates it locally right after a successful save.
    touchDraftVersion() {
      if (this.program) this.program.draftVersion.updatedAt = new Date();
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
        this.touchDraftVersion();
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
              body: {
                ...payload,
                title: normalizeTranslation(payload.title),
                description: normalizeTranslation(payload.description),
              },
            }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s => (s.id === response.data.id ? response.data : s),
        );
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.stage = false;
      }

      return state;
    },
    async updateStageCover(stageId: string, coverId: string | null) {
      if (this.loading.save.stageCover || !this.program) return false;
      this.loading.save.stageCover = true;
      let state = true;

      try {
        const response = await $fetch<ApiResponse<Stage>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/cover`,
          {
            method: 'PUT',
            ...useApiOptions({ body: { coverId } }),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s => (s.id === response.data.id ? response.data : s),
        );
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.stageCover = false;
      }

      return state;
    },
    async deleteStage(stageId: string) {
      if (this.loading.delete.stage.includes(stageId) || !this.program)
        return false;
      this.loading.delete.stage.push(stageId);
      let state = true;

      try {
        await $fetch(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}`,
          {
            method: 'DELETE',
            ...useApiOptions(),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.filter(
          s => s.id !== stageId,
        );
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.delete.stage.splice(
          this.loading.delete.stage.indexOf(stageId),
          1,
        );
      }

      return state;
    },
    async duplicateStage(stageId: string): Promise<Nullable<Stage>> {
      if (this.loading.duplicate.stage.includes(stageId) || !this.program)
        return null;
      this.loading.duplicate.stage.push(stageId);
      let created: Nullable<Stage> = null;

      try {
        const response = await $fetch<ApiResponse<Stage>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/duplicate`,
          {
            method: 'POST',
            ...useApiOptions(),
          },
        );
        created = response.data;

        this.program.draftVersion.stages = [
          ...this.program.draftVersion.stages.map(s =>
            s.position >= response.data.position
              ? { ...s, position: s.position + 1 }
              : s,
          ),
          created,
        ].sort((a, b) => a.position - b.position);
        this.touchDraftVersion();
      }
      catch {
        created = null;
      }
      finally {
        this.loading.duplicate.stage.splice(
          this.loading.duplicate.stage.indexOf(stageId),
          1,
        );
      }

      return created;
    },
    async moveStage(stageId: string, toIndex: number) {
      if (!this.program) return;

      const stages = this.program.draftVersion.stages;
      const fromIndex = stages.findIndex(s => s.id === stageId);
      if (fromIndex === -1 || fromIndex === toIndex) return;

      const reordered = [...stages];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved!);
      this.program.draftVersion.stages = reordered.map((s, index) => ({
        ...s,
        position: index,
      }));
      this.touchDraftVersion();

      try {
        await serializeStageMove(() =>
          $fetch(
            `${this.apiUrl}/programs/builder/${this.program!.id}/stages/${stageId}/position`,
            {
              method: 'PUT',
              ...useApiOptions({ body: { toIndex } }),
            },
          ),
        );
      }
      catch {
        await this.load(this.program.id, true);
      }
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
        this.touchDraftVersion();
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
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.save.content = false;
      }

      return state;
    },
    async duplicateContent(
      stageId: string,
      contentId: string,
    ): Promise<Nullable<Content>> {
      if (this.loading.duplicate.content.includes(contentId) || !this.program)
        return null;
      this.loading.duplicate.content.push(contentId);
      let created: Nullable<Content> = null;

      try {
        const response = await $fetch<ApiResponse<Content>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/duplicate`,
          {
            method: 'POST',
            ...useApiOptions(),
          },
        );
        created = response.data;

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          stage =>
            stage.id === stageId
              ? {
                  ...stage,
                  contents: [
                    ...stage.contents.map(content =>
                      content.position >= response.data.position
                        ? { ...content, position: content.position + 1 }
                        : content,
                    ),
                    response.data,
                  ].sort((a, b) => a.position - b.position),
                }
              : stage,
        );
        this.touchDraftVersion();
      }
      catch {
        created = null;
      }
      finally {
        this.loading.duplicate.content.splice(
          this.loading.duplicate.content.indexOf(contentId),
          1,
        );
      }

      return created;
    },
    async deleteContent(stageId: string, contentId: string) {
      if (this.loading.delete.content.includes(contentId) || !this.program)
        return false;
      this.loading.delete.content.push(contentId);
      let state = true;

      try {
        await $fetch(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}`,
          {
            method: 'DELETE',
            ...useApiOptions(),
          },
        );

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          stage =>
            stage.id === stageId
              ? {
                  ...stage,
                  contents: stage.contents.filter(
                    content => content.id !== contentId,
                  ),
                }
              : stage,
        );
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.delete.content.splice(
          this.loading.delete.content.indexOf(contentId),
          1,
        );
      }

      return state;
    },
    async moveContent(
      stageId: string,
      contentId: string,
      toStageId: string,
      toIndex: number,
    ) {
      if (!this.program) return;

      const stages = this.program.draftVersion.stages;
      const fromStage = stages.find(s => s.id === stageId);
      const moved = fromStage?.contents.find(c => c.id === contentId);
      if (!fromStage || !moved) return;

      const sameStage = toStageId === stageId;

      if (sameStage) {
        this.program.draftVersion.stages = stages.map((stage) => {
          if (stage.id !== stageId) return stage;

          const reordered = stage.contents.filter(c => c.id !== contentId);
          reordered.splice(toIndex, 0, moved);

          return {
            ...stage,
            contents: reordered.map((c, index) => ({ ...c, position: index })),
          };
        });
      }
      else {
        // Add to the destination stage, navigate there if this content is
        // the one currently open, and only then remove it from the source
        // stage — in that order. Removing it first would null out the
        // page's `content` computed while the route still points at the
        // old stage, so any request still in flight for it (e.g. the title
        // autosave) keeps using the stale stageId, which the backend no
        // longer finds this content under, and 500s.
        this.program.draftVersion.stages = stages.map((stage) => {
          if (stage.id !== toStageId) return stage;

          const reordered = [...stage.contents];
          reordered.splice(toIndex, 0, moved);

          return {
            ...stage,
            contents: reordered.map((c, index) => ({ ...c, position: index })),
          };
        });

        if (useRoute().params.contentId === contentId) {
          await navigateTo(
            useProgramLink(`/stages/${toStageId}/contents/${contentId}`).value,
          );
        }

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          (stage) => {
            if (stage.id !== stageId) return stage;

            return {
              ...stage,
              contents: stage.contents
                .filter(c => c.id !== contentId)
                .map((c, index) => ({ ...c, position: index })),
            };
          },
        );
      }
      this.touchDraftVersion();

      try {
        await serializeContentMove(() =>
          $fetch(
            `${this.apiUrl}/programs/builder/${this.program!.id}/stages/${stageId}/contents/${contentId}/position`,
            {
              method: 'PUT',
              ...useApiOptions({
                body: { toIndex, toStageId: sameStage ? undefined : toStageId },
              }),
            },
          ),
        );
      }
      catch {
        await this.load(this.program.id, true);
      }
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
        this.touchDraftVersion();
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
        this.touchDraftVersion();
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
        this.touchDraftVersion();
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
        this.touchDraftVersion();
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
    async duplicateSection(
      stageId: string,
      contentId: string,
      sectionId: string,
    ): Promise<Nullable<Section>> {
      if (this.loading.duplicate.section.includes(sectionId) || !this.program)
        return null;
      this.loading.duplicate.section.push(sectionId);
      let created: Nullable<Section> = null;

      try {
        const response = await $fetch<ApiResponse<Section>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/stages/${stageId}/contents/${contentId}/sections/${sectionId}/duplicate`,
          {
            method: 'POST',
            ...useApiOptions(),
          },
        );
        created = response.data;

        this.program.draftVersion.stages = this.program.draftVersion.stages.map(
          s =>
            s.id === stageId
              ? {
                  ...s,
                  contents: s.contents.map(c =>
                    c.id === contentId
                      ? {
                          ...c,
                          sections: [
                            ...c.sections.map(sec =>
                              sec.position >= response.data.position
                                ? { ...sec, position: sec.position + 1 }
                                : sec,
                            ),
                            response.data,
                          ].sort((a, b) => a.position - b.position),
                        }
                      : c,
                  ),
                }
              : s,
        );
        this.touchDraftVersion();
      }
      catch {
        created = null;
      }
      finally {
        this.loading.duplicate.section.splice(
          this.loading.duplicate.section.indexOf(sectionId),
          1,
        );
      }

      return created;
    },
    async moveSection(
      stageId: string,
      contentId: string,
      sectionId: string,
      toContentId: string,
      toIndex: number,
    ) {
      if (!this.program) return;

      const stages = this.program.draftVersion.stages;
      const fromStage = stages.find(s => s.id === stageId);
      const fromContent = fromStage?.contents.find(c => c.id === contentId);
      const moved = fromContent?.sections.find(s => s.id === sectionId);
      if (!fromStage || !fromContent || !moved) return;

      const sameContent = toContentId === contentId;

      this.program.draftVersion.stages = stages.map(stage => ({
        ...stage,
        contents: stage.contents.map((content) => {
          if (content.id === contentId && !sameContent) {
            return {
              ...content,
              sections: content.sections
                .filter(s => s.id !== sectionId)
                .map((s, index) => ({ ...s, position: index })),
            };
          }

          if (content.id === toContentId) {
            const remaining = sameContent
              ? content.sections.filter(s => s.id !== sectionId)
              : content.sections;
            const reordered = [...remaining];
            reordered.splice(toIndex, 0, moved);

            return {
              ...content,
              sections: reordered.map((s, index) => ({
                ...s,
                position: index,
              })),
            };
          }

          return content;
        }),
      }));
      this.touchDraftVersion();

      try {
        await serializeSectionMove(() =>
          $fetch(
            `${this.apiUrl}/programs/builder/${this.program!.id}/stages/${stageId}/contents/${contentId}/sections/${sectionId}/position`,
            {
              method: 'PUT',
              ...useApiOptions({
                body: {
                  toIndex,
                  toContentId: sameContent ? undefined : toContentId,
                },
              }),
            },
          ),
        );
      }
      catch {
        await this.load(this.program.id, true);
      }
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

    // conditions
    async createCondition(
      target: { stageId: string; contentId?: string },
      payload: {
        type: UnlockConditionType;
        days?: number;
        requiredContentId?: string;
        requiredStageId?: string;
      },
    ): Promise<Nullable<UnlockCondition>> {
      if (this.loading.create.condition || !this.program) return null;
      this.loading.create.condition = true;
      let created: Nullable<UnlockCondition> = null;

      try {
        const base = target.contentId
          ? `stages/${target.stageId}/contents/${target.contentId}`
          : `stages/${target.stageId}`;
        const response = await $fetch<ApiResponse<UnlockCondition>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/${base}/conditions`,
          {
            method: 'POST',
            ...useApiOptions({ body: payload }),
          },
        );
        created = response.data;

        this.program.draftVersion.conditions = [
          ...this.program.draftVersion.conditions,
          created,
        ];
        this.touchDraftVersion();
      }
      catch {
        created = null;
      }
      finally {
        this.loading.create.condition = false;
      }

      return created;
    },
    async updateCondition(
      target: { stageId: string; contentId?: string },
      conditionId: string,
      payload: {
        days?: number;
        requiredContentId?: string;
        requiredStageId?: string;
      },
    ): Promise<Nullable<UnlockCondition>> {
      if (this.loading.save.condition.includes(conditionId) || !this.program)
        return null;
      this.loading.save.condition.push(conditionId);
      let updated: Nullable<UnlockCondition> = null;

      try {
        const base = target.contentId
          ? `stages/${target.stageId}/contents/${target.contentId}`
          : `stages/${target.stageId}`;
        const response = await $fetch<ApiResponse<UnlockCondition>>(
          `${this.apiUrl}/programs/builder/${this.program.id}/${base}/conditions/${conditionId}`,
          {
            method: 'PUT',
            ...useApiOptions({ body: payload }),
          },
        );
        updated = response.data;

        this.program.draftVersion.conditions = this.program.draftVersion.conditions.map(
          c => (c.id === conditionId ? updated! : c),
        );
        this.touchDraftVersion();
      }
      catch {
        updated = null;
      }
      finally {
        this.loading.save.condition.splice(
          this.loading.save.condition.indexOf(conditionId),
          1,
        );
      }

      return updated;
    },
    async deleteCondition(
      target: { stageId: string; contentId?: string },
      conditionId: string,
    ) {
      if (this.loading.delete.condition.includes(conditionId) || !this.program)
        return false;
      this.loading.delete.condition.push(conditionId);
      let state = true;

      try {
        const base = target.contentId
          ? `stages/${target.stageId}/contents/${target.contentId}`
          : `stages/${target.stageId}`;
        await $fetch(
          `${this.apiUrl}/programs/builder/${this.program.id}/${base}/conditions/${conditionId}`,
          {
            method: 'DELETE',
            ...useApiOptions(),
          },
        );

        this.program.draftVersion.conditions = this.program.draftVersion.conditions.filter(
          c => c.id !== conditionId,
        );
        this.touchDraftVersion();
      }
      catch {
        state = false;
      }
      finally {
        this.loading.delete.condition.splice(
          this.loading.delete.condition.indexOf(conditionId),
          1,
        );
      }

      return state;
    },
  },
});
