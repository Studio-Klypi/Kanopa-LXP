import {
  Language,
  type Program,
  type ProgramVersion,
  type Section,
  SectionType,
  type Translation,
  TranslationUtils,
} from '@kanopa/types';

const LANGUAGES = new Set<string>(Object.values(Language));

export function isFilled(value?: string | null): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

// an optional Translation field is never persisted as a literal `null` — the API always
// initializes it via TranslationUtils.buildTranslation() (`{fr: null, en: null, ...}`), so a
// plain truthy check can't tell "untouched placeholder" from "actually started" apart
function hasContent(
  translation: Translation | null | undefined,
): translation is Translation {
  return !!translation && Object.values(translation).some(isFilled);
}

// keeps the API payload consistent with the completeness check: an empty string is a missing translation
export function normalizeTranslation(translation: Translation): Translation {
  return Object.fromEntries(
    Object.entries(translation).map(([lang, value]) => [
      lang,
      isFilled(value) ? value : null,
    ]),
  ) as Translation;
}

function isTranslationShape(value: unknown): value is Translation {
  return (
    typeof value === 'object'
    && value !== null
    && !Array.isArray(value)
    && Object.keys(value).every(key => LANGUAGES.has(key))
  );
}

// walks any section-config payload and, for every translated field, sends `null`
// instead of `{}`/all-blank values — the API rejects a translation with no real content
export function normalizeTranslations<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(entry => normalizeTranslations(entry)) as T;
  }

  if (value !== null && typeof value === 'object') {
    if (isTranslationShape(value)) {
      const hasContent = Object.values(value).some(isFilled);
      return (hasContent ? normalizeTranslation(value) : null) as T;
    }

    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        normalizeTranslations(entry),
      ]),
    ) as T;
  }

  return value;
}

// one place within a section's config a translation lives at — `path` is empty for a
// section-wide field, or carries the (possibly nested) repeatable item it belongs to
// (a carousel slide, a quiz question's option, ...) so the UI can both label and group it
export interface SectionTranslationPathStep {
  kind: string;
  index: number;
}
export interface SectionTranslationField {
  path: SectionTranslationPathStep[];
  fieldKey: string;
  translation: Translation;
}

// og* fields on SectionLink are fetched server-side from the target URL, not authored content
export function collectSectionTranslationFields(
  section: Section,
): SectionTranslationField[] {
  const fields: SectionTranslationField[] = [];
  // section.title is a pure display override: the UI already falls back to the section
  // type's own label (e.g. "Texte", "Quiz") when it's empty in the active language, so an
  // untranslated title never actually degrades anything and shouldn't be tracked at all

  // the type claims `config` always matches the section's type, but a freshly created
  // section can reach us before its config exists — treat it as untranslated, not a crash
  if (!section.config) {
    fields.push({
      path: [],
      fieldKey: 'fields.section-title.label',
      translation: TranslationUtils.buildTranslation(),
    });
    return fields;
  }

  switch (section.type) {
    case SectionType.Text:
      fields.push({ path: [], fieldKey: 'fields.description', translation: section.config.body });
      break;

    case SectionType.Carousel:
      section.config.slides.forEach((slide, i) => {
        const path = [{ kind: 'slide', index: i + 1 }];
        // unlike the Image section, a carousel slide's alt is only mandatory once it
        // *also* has a file — an untouched (null) alt must still count as missing then
        if (hasContent(slide.alt) || (!!slide.asset && !slide.decorative)) {
          fields.push({
            path,
            fieldKey: 'fields.image.alt',
            translation: slide.alt ?? TranslationUtils.buildTranslation(),
          });
        }
        if (hasContent(slide.title)) fields.push({ path, fieldKey: 'fields.title', translation: slide.title });
        if (hasContent(slide.body)) fields.push({ path, fieldKey: 'fields.description', translation: slide.body });
      });
      break;

    case SectionType.File:
      if (hasContent(section.config.label))
        fields.push({ path: [], fieldKey: 'fields.file.label', translation: section.config.label });
      if (hasContent(section.config.description)) {
        fields.push({
          path: [],
          fieldKey: 'fields.file.description',
          translation: section.config.description,
        });
      }
      break;

    case SectionType.Form:
      if (hasContent(section.config.intro))
        fields.push({ path: [], fieldKey: 'fields.form.intro', translation: section.config.intro });

      section.config.pages.forEach((page, pageIndex) => {
        const pagePath = [{ kind: 'page', index: pageIndex + 1 }];
        if (hasContent(page.title)) {
          fields.push({ path: pagePath, fieldKey: 'fields.form.page-title', translation: page.title });
        }
        if (hasContent(page.description)) {
          fields.push({
            path: pagePath,
            fieldKey: 'fields.form.page-description',
            translation: page.description,
          });
        }

        page.fields.forEach((pageField, fieldIndex) => {
          const fieldPath = [...pagePath, { kind: 'field', index: fieldIndex + 1 }];
          fields.push({ path: fieldPath, fieldKey: 'fields.form.label', translation: pageField.label });
          if (hasContent(pageField.help)) {
            fields.push({ path: fieldPath, fieldKey: 'fields.form.help', translation: pageField.help });
          }
          if (hasContent(pageField.scaleMinLabel)) {
            fields.push({
              path: fieldPath,
              fieldKey: 'fields.form.scale-min-label',
              translation: pageField.scaleMinLabel,
            });
          }
          if (hasContent(pageField.scaleMaxLabel)) {
            fields.push({
              path: fieldPath,
              fieldKey: 'fields.form.scale-max-label',
              translation: pageField.scaleMaxLabel,
            });
          }

          pageField.options.forEach((option, optionIndex) => {
            fields.push({
              path: [...fieldPath, { kind: 'option', index: optionIndex + 1 }],
              fieldKey: 'fields.form.option',
              translation: option.label,
            });
          });
        });
      });
      break;

    case SectionType.Image:
      // for an Image section, alt is mandatory as soon as it isn't decorative,
      // whether or not a file has been uploaded yet — so an untouched (null)
      // alt must still count as missing
      if (hasContent(section.config.alt) || !section.config.decorative) {
        fields.push({
          path: [],
          fieldKey: 'fields.image.alt',
          translation: section.config.alt ?? TranslationUtils.buildTranslation(),
        });
      }
      if (hasContent(section.config.caption)) {
        fields.push({ path: [], fieldKey: 'fields.image.caption', translation: section.config.caption });
      }
      break;

    case SectionType.Link:
      if (hasContent(section.config.label))
        fields.push({ path: [], fieldKey: 'fields.link.label', translation: section.config.label });
      if (hasContent(section.config.description)) {
        fields.push({
          path: [],
          fieldKey: 'fields.link.description',
          translation: section.config.description,
        });
      }
      if (hasContent(section.config.urlByLang)) {
        fields.push({
          path: [],
          fieldKey: 'fields.link.url-by-lang',
          translation: section.config.urlByLang,
        });
      }
      break;

    case SectionType.Quiz:
      if (hasContent(section.config.intro))
        fields.push({ path: [], fieldKey: 'fields.quiz.intro', translation: section.config.intro });

      section.config.questions.forEach((question, questionIndex) => {
        const path = [{ kind: 'question', index: questionIndex + 1 }];
        fields.push({ path, fieldKey: 'fields.quiz.prompt', translation: question.prompt });
        if (hasContent(question.explanation)) {
          fields.push({ path, fieldKey: 'fields.quiz.explanation', translation: question.explanation });
        }
        if (hasContent(question.imageAlt)) {
          fields.push({ path, fieldKey: 'fields.image.alt', translation: question.imageAlt });
        }

        question.options.forEach((option, optionIndex) => {
          fields.push({
            path: [...path, { kind: 'option', index: optionIndex + 1 }],
            fieldKey: 'fields.quiz.option',
            translation: option.label,
          });
        });
      });
      break;

    case SectionType.TaskList:
      section.config.tasks.forEach((task, taskIndex) => {
        const path = [{ kind: 'task', index: taskIndex + 1 }];
        fields.push({ path, fieldKey: 'fields.task.label', translation: task.label });
        if (hasContent(task.description)) {
          fields.push({ path, fieldKey: 'fields.task.description', translation: task.description });
        }
      });
      break;

    case SectionType.Timeline:
      section.config.items.forEach((item, itemIndex) => {
        const path = [{ kind: 'item', index: itemIndex + 1 }];
        fields.push({ path, fieldKey: 'fields.timeline.label', translation: item.label });
        fields.push({ path, fieldKey: 'fields.timeline.title', translation: item.title });
        if (hasContent(item.body)) {
          fields.push({ path, fieldKey: 'fields.timeline.description', translation: item.body });
        }
        if (hasContent(item.imageAlt)) {
          fields.push({ path, fieldKey: 'fields.image.alt', translation: item.imageAlt });
        }
      });
      break;

    case SectionType.Upload:
      if (hasContent(section.config.instructions)) {
        fields.push({
          path: [],
          fieldKey: 'fields.instructions',
          translation: section.config.instructions,
        });
      }
      break;

    case SectionType.Video:
      if (hasContent(section.config.transcript)) {
        fields.push({
          path: [],
          fieldKey: 'fields.video.transcript',
          translation: section.config.transcript,
        });
      }
      if (hasContent(section.config.title)) {
        fields.push({ path: [], fieldKey: 'fields.video.title', translation: section.config.title });
      }
      break;
  }

  return fields;
}

export function collectSectionTranslations(section: Section): Translation[] {
  return collectSectionTranslationFields(section).map(field => field.translation);
}

export function collectTranslations(
  program: Program & { draftVersion: ProgramVersion },
): Translation[] {
  const translations: Translation[] = [program.title, program.description];

  for (const stage of program.draftVersion.stages) {
    translations.push(stage.title);
    // an untouched (all-null) description isn't "missing" anything — it only joins
    // the tracked set once the author actually starts filling it in some language
    if (hasContent(stage.description)) translations.push(stage.description);

    for (const content of stage.contents) {
      translations.push(content.title);

      for (const section of content.sections) {
        translations.push(...collectSectionTranslations(section));
      }
    }
  }

  return translations;
}

// a single missing translation within a node — `path` locates it inside a repeatable
// item (a slide, a quiz question's option, ...) the same way SectionTranslationField does
export interface MissingField {
  path: SectionTranslationPathStep[];
  fieldKey: string;
}

export type MissingTranslationNode
  = | { scope: 'program'; fields: MissingField[] }
    | { scope: 'stage'; stageId: string; title: Translation; fields: MissingField[] }
    | {
      scope: 'content';
      stageId: string;
      contentId: string;
      title: Translation;
      fields: MissingField[];
    }
    | {
      scope: 'section';
      stageId: string;
      contentId: string;
      sectionId: string;
      sectionType: SectionType;
      title: Translation | null;
      fields: MissingField[];
    };

// mirrors collectTranslations' traversal, but keeps enough of the program tree around each
// missing field to point back at it (stage/content/section ids) instead of just a boolean
export function collectMissingTranslations(
  program: Program & { draftVersion: ProgramVersion },
  lang: Language,
): MissingTranslationNode[] {
  const nodes: MissingTranslationNode[] = [];

  const programFields: MissingField[] = [];
  if (!isFilled(program.title[lang])) {
    programFields.push({ path: [], fieldKey: 'fields.title' });
  }
  if (!isFilled(program.description[lang])) {
    programFields.push({ path: [], fieldKey: 'fields.description' });
  }
  if (programFields.length > 0) {
    nodes.push({ scope: 'program', fields: programFields });
  }

  for (const stage of program.draftVersion.stages) {
    const stageFields: MissingField[] = [];
    if (!isFilled(stage.title[lang])) {
      stageFields.push({ path: [], fieldKey: 'fields.title' });
    }
    if (hasContent(stage.description) && !isFilled(stage.description[lang])) {
      stageFields.push({ path: [], fieldKey: 'fields.description' });
    }
    if (stageFields.length > 0) {
      nodes.push({
        scope: 'stage',
        stageId: stage.id,
        title: stage.title,
        fields: stageFields,
      });
    }

    for (const content of stage.contents) {
      if (!isFilled(content.title[lang])) {
        nodes.push({
          scope: 'content',
          stageId: stage.id,
          contentId: content.id,
          title: content.title,
          fields: [{ path: [], fieldKey: 'fields.title' }],
        });
      }

      for (const section of content.sections) {
        const missingFields = collectSectionTranslationFields(section)
          .filter(field => !isFilled(field.translation[lang]))
          .map(({ path, fieldKey }) => ({ path, fieldKey }));

        if (missingFields.length > 0) {
          nodes.push({
            scope: 'section',
            stageId: stage.id,
            contentId: content.id,
            sectionId: section.id,
            sectionType: section.type,
            title: section.title,
            fields: missingFields,
          });
        }
      }
    }
  }

  return nodes;
}

export function fallbackTranslation(
  translation: Translation | null | undefined,
): string | null {
  if (!translation) return null;
  return Object.values(translation).find(isFilled) ?? null;
}

// a muted dot for an untouched language keeps every row visually consistent while still
// reading as neutral ("nothing here yet") rather than as a problem to fix, unlike the
// amber dot reserved for a language the author actually started and left unfinished
export function translationStatusDotClass(
  language: Language,
  completeLanguages: Language[],
  partialLanguages: Language[],
): string {
  if (completeLanguages.includes(language)) return 'bg-emerald-600 dark:bg-emerald-500';
  if (partialLanguages.includes(language)) return 'bg-amber-600 dark:bg-amber-500';
  return 'bg-muted-foreground/40';
}
