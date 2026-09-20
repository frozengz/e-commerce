import { useI18n } from "../../i18n/I18nContext";
import PreferencesControls from "../PreferencesControls";

export default function AppearanceSection() {
  const { t } = useI18n();

  return (
    <section className="settings-section" aria-labelledby="appearance-title">
      <div className="settings-head">
        <h2 id="appearance-title">{t("settings.appearance.title")}</h2>
        <p>{t("settings.appearance.desc")}</p>
      </div>

      <div className="settings-body">
        <PreferencesControls idPrefix="settings" />
      </div>
    </section>
  );
}
