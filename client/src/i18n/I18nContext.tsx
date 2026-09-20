import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  detectLanguage,
  isLanguageCode,
  type LanguageCode,
} from "./languages";
import type { TranslationKey } from "./locales/ru";

const STORAGE_KEY = "app.language";

type Params = Record<string, string | number>;

type I18nContextValue = {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  /** Перевод по ключу; в тексте можно использовать подстановки вида {name} */
  t: (key: TranslationKey, params?: Params) => string;
  /** Перевод кода ошибки (с сервера или созданного на клиенте) */
  tError: (code: string | null | undefined) => string;
  formatDate: (value: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function readLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLanguageCode(saved)) return saved;
  } catch {
    /* localStorage может быть недоступен (например, режим приватности) */
  }
  return detectLanguage();
}

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readLanguage);

  const definition = LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0];
  const fallback = LANGUAGES.find((item) => item.code === DEFAULT_LANGUAGE) ?? LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Если язык сменили в соседней вкладке — подхватываем
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY && isLanguageCode(event.newValue)) {
        setLanguageState(event.newValue);
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* выбор просто не сохранится между визитами */
    }
  }, []);

  const lookup = useCallback(
    (key: string): string | undefined =>
      (definition.messages as Record<string, string>)[key] ??
      (fallback.messages as Record<string, string>)[key],
    [definition, fallback],
  );

  const t = useCallback(
    (key: TranslationKey, params?: Params) => interpolate(lookup(key) ?? key, params),
    [lookup],
  );

  const tError = useCallback(
    (code: string | null | undefined) =>
      (code ? lookup(`error.${code}`) : undefined) ?? lookup("error.unknown") ?? "Error",
    [lookup],
  );

  const formatDate = useCallback(
    (value: string | number | Date, options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(definition.locale, options).format(new Date(value)),
    [definition],
  );

  const value = useMemo(
    () => ({ language, setLanguage, t, tError, formatDate }),
    [language, setLanguage, t, tError, formatDate],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n нужно вызывать внутри <I18nProvider>");
  }
  return context;
}
