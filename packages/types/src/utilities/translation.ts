import { List, Nullable, Optional } from "../objects/object.js";
import { Language } from "../entities/auth/user.js";
import { Translation } from "../entities/translation.js";

export class TranslationUtils {
  private static languages = Object.values(Language);

  static buildTranslation(input?: Translation): Translation {
    const defaultRecord = Object.values(Language).reduce<Translation>(
      (acc, lang) => {
        acc[lang] = null;
        return acc;
      },
      {} as Translation,
    );
    if (!input) return defaultRecord;
    return {
      ...defaultRecord,
      ...input,
    };
  }

  static isLanguage(key: string): key is Language {
    return TranslationUtils.languages.some((lang) => key === lang);
  }
  static isValidValue(value: unknown): value is Optional<Nullable<string>> {
    return typeof value === "string" || value === null || value === undefined;
  }

  static isTranslation(field: unknown): field is Translation {
    if (typeof field !== "object" || !field) return false;
    const candidate = field as Record<string, unknown>;
    return Object.keys(candidate).every(
      (key) =>
        TranslationUtils.isLanguage(key) &&
        TranslationUtils.isValidValue(candidate[key]),
    );
  }

  static isConfigured(
    translation: Optional<Nullable<Translation>>,
    lang: Language,
  ): boolean {
    if (typeof translation !== "object" || translation === null) return false;

    const value = translation[lang];
    return typeof value === "string" && value.trim().length > 0;
  }

  static isFieldInUse(translation: Optional<Nullable<Translation>>): boolean {
    return TranslationUtils.languages.some((lang) =>
      TranslationUtils.isConfigured(translation, lang),
    );
  }

  private static normalizeTranslation(
    value: unknown,
    field: string,
  ): Translation {
    if (value === null || value === undefined) return {} as Translation;
    if (!TranslationUtils.isTranslation(value))
      throw new Error(`${field} is not a translation field.`);
    return value;
  }

  static findIncompleteLanguages<T>(
    object: T,
    requiredFields: List<keyof T>,
    optionalFields: List<keyof T>,
  ): Map<Language, List<keyof T>> {
    const map = new Map<Language, List<keyof T>>();
    const allFields = [...requiredFields, ...optionalFields];

    const translations = new Map<keyof T, Translation>();
    allFields.forEach((field) => {
      translations.set(
        field,
        TranslationUtils.normalizeTranslation(object[field], field.toString()),
      );
    });

    const attemptedLanguages = new Set<Language>();
    allFields.forEach((field) => {
      const translation = translations.get(field)!;
      TranslationUtils.languages.forEach((lang) => {
        if (TranslationUtils.isConfigured(translation, lang))
          attemptedLanguages.add(lang);
      });
    });

    attemptedLanguages.forEach((lang) => {
      const missingFields: List<keyof T> = [];

      requiredFields.forEach((field) => {
        const translation = translations.get(field)!;
        if (!TranslationUtils.isConfigured(translation, lang))
          missingFields.push(field);
      });
      optionalFields.forEach((field) => {
        const translation = translations.get(field)!;
        if (
          TranslationUtils.isFieldInUse(translation) &&
          !TranslationUtils.isConfigured(translation, lang)
        )
          missingFields.push(field);
      });

      if (missingFields.length > 0) map.set(lang, missingFields);
    });

    return map;
  }

  static verbose(
    incompleteLanguages: Map<Language, List<string>>,
  ): List<string> {
    const lines: List<string> = [];

    incompleteLanguages.forEach((fields, lang) => {
      lines.push(`${lang}: ${fields.join(", ")}.`);
    });

    return lines;
  }

  static hasRegression(
    protectedLanguages: List<Language>,
    newTranslations: Translation,
  ) {
    return protectedLanguages.some(
      (lang) => !TranslationUtils.isConfigured(newTranslations, lang),
    );
  }
}
