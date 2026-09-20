import { en } from "./locales/en";
import { ru, type Messages } from "./locales/ru";

export type LanguageDefinition = {
  /** Код языка (BCP 47, например "ru", "en", "de") */
  code: string;
  /** Название языка на нём самом — показывается в списке выбора */
  label: string;
  /** Локаль для форматирования дат и чисел */
  locale: string;
  messages: Messages;
};

/**
 * Чтобы добавить язык:
 *   1. создайте файл locales/xx.ts по образцу en.ts (TypeScript подскажет недостающие ключи);
 *   2. добавьте его одной строкой в этот список.
 * Всё остальное (переключатели, сохранение выбора, <html lang>) подхватится само.
 */
export const LANGUAGES = [
  { code: "ru", label: "Русский", locale: "ru-RU", messages: ru },
  { code: "en", label: "English", locale: "en-US", messages: en },
] as const satisfies readonly LanguageDefinition[];

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: LanguageCode = "ru";

export function isLanguageCode(value: unknown): value is LanguageCode {
  return LANGUAGES.some((language) => language.code === value);
}

/** Подбирает язык по настройкам браузера, а если такого нет — берёт язык по умолчанию. */
export function detectLanguage(): LanguageCode {
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];

  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    const match = LANGUAGES.find((language) => language.code === base);
    if (match) return match.code;
  }

  return DEFAULT_LANGUAGE;
}
