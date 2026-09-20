import RichText from "../components/RichText";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";

export default function AboutPage() {
  const { t } = useI18n();
  usePageTitle(t("about.title"));

  return (
    <div className="container prose">
      <h1>{t("about.title")}</h1>
      <p>{t("about.intro")}</p>

      <h2>{t("about.tech.title")}</h2>
      <ul>
        <li>{t("about.tech.client")}</li>
        <li>{t("about.tech.server")}</li>
        <li>{t("about.tech.db")}</li>
        <li>{t("about.tech.security")}</li>
      </ul>

      <h2>{t("about.extend.title")}</h2>
      <p>
        <RichText text={t("about.extend.text")} />
      </p>
    </div>
  );
}
