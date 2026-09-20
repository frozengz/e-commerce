import { useI18n } from "../i18n/I18nContext";
import { LANGUAGES, isLanguageCode } from "../i18n/languages";
import type { TranslationKey } from "../i18n/locales/ru";
import { useTheme, type ThemePreference } from "../theme/ThemeContext";
import SegmentedControl from "./SegmentedControl";

const THEME_OPTIONS: { value: ThemePreference; label: TranslationKey }[] = [
  { value: "light", label: "prefs.theme.light" },
  { value: "dark", label: "prefs.theme.dark" },
  { value: "system", label: "prefs.theme.system" },
];

/**
 * Переключатели темы и языка. Используются в шапке (выезжающее меню)
 * и на странице настроек — состояние у них общее.
 * idPrefix нужен, чтобы id и name не совпадали, когда компонент показан в двух местах сразу.
 */
export default function PreferencesControls({ idPrefix }: { idPrefix: string }) {
  const { t, language, setLanguage } = useI18n();
  const { preference, setPreference } = useTheme();

  return (
    <div className="prefs">
      <SegmentedControl
        name={`${idPrefix}-theme`}
        legend={t("prefs.theme")}
        value={preference}
        options={THEME_OPTIONS.map((option) => ({ value: option.value, label: t(option.label) }))}
        onChange={setPreference}
      />

      <div className="prefs-field">
        <label htmlFor={`${idPrefix}-language`}>{t("prefs.language")}</label>
        <select
          id={`${idPrefix}-language`}
          value={language}
          onChange={(event) => {
            if (isLanguageCode(event.target.value)) setLanguage(event.target.value);
          }}
        >
          {LANGUAGES.map((item) => (
            <option key={item.code} value={item.code} lang={item.code}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
