import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nContext";
import PreferencesMenu from "./PreferencesMenu";
import UserMenu from "./UserMenu";

export default function Header() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Закрываем мобильное меню при переходе на другую страницу
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="logo">
          {t("site.name")}
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? t("nav.menuClose") : t("nav.menuOpen")}
        </button>

        <nav id="site-nav" className={`nav${menuOpen ? " open" : ""}`} aria-label={t("nav.label")}>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end>
                {t("nav.home")}
              </NavLink>
            </li>
            <li>
              <NavLink to="/about">{t("nav.about")}</NavLink>
            </li>
          </ul>

          <div className="nav-actions">
            {user ? (
              <UserMenu />
            ) : (
              <>
                <PreferencesMenu />
                <Link to="/login" className="btn btn-text">
                  {t("nav.login")}
                </Link>
                <Link to="/register" className="btn btn-primary">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
