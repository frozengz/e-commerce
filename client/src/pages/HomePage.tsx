import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";
import type { TranslationKey } from "../i18n/locales/ru";

const facts: { title: TranslationKey; text: TranslationKey }[] = [
  { title: "home.fact.routing.title", text: "home.fact.routing.text" },
  { title: "home.fact.auth.title", text: "home.fact.auth.text" },
  { title: "home.fact.profile.title", text: "home.fact.profile.text" },
  { title: "home.fact.db.title", text: "home.fact.db.text" },
  { title: "home.fact.validation.title", text: "home.fact.validation.text" },
];

export default function HomePage() {
  const { user } = useAuth();
  const { t } = useI18n();
  usePageTitle();

  return (
    <div className="container">
      <section className="hero">
        <h1>
          {t("home.heroTitleLead")} <span className="nowrap">{t("home.heroTitleTail")}</span>
        </h1>
        <p>{t("home.heroText")}</p>
        <div className="hero-actions">
          {user ? (
            <Link to="/profile" className="btn btn-primary">
              {t("home.cta.profile")}
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary">
                {t("home.cta.register")}
              </Link>
              <Link to="/login" className="btn btn-outline">
                {t("home.cta.login")}
              </Link>
            </>
          )}
        </div>
      </section>

      <section aria-labelledby="facts-title">
        <h2 id="facts-title" className="section-title">
          {t("home.facts.title")}
        </h2>
        <dl className="facts">
          {facts.map((fact) => (
            <div className="fact" key={fact.title}>
              <dt>{t(fact.title)}</dt>
              <dd>{t(fact.text)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
