import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nContext";

export default function Footer() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>{t("footer.copyright", { year: new Date().getFullYear(), name: t("site.name") })}</p>

        <nav aria-label={t("footer.nav")}>
          <ul className="footer-nav">
            <li>
              <Link to="/">{t("nav.home")}</Link>
            </li>
            <li>
              <Link to="/about">{t("nav.about")}</Link>
            </li>
            <li>
              {user ? <Link to="/profile">{t("menu.profile")}</Link> : <Link to="/login">{t("nav.login")}</Link>}
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
