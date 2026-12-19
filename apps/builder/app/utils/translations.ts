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

// og* fields on SectionLink are fetched server-side from the target URL, not authored content
export function collectSectionTranslations(section: Section): Translation[] {
  const translations: Translation[] = [];
  if (section.title) translations.push(section.title);

  // the type claims `config` always matches the section's type, but a freshly created
  // section can reach us before its config exists — treat it as untranslated, not a crash
  if (!section.config) {
    translations.push(TranslationUtils.buildTranslation());
    return translations;
  }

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
      if (section.config.instructions)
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

export function collectTranslations(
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
