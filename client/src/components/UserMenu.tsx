import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDropdown } from "../hooks/useDropdown";
import { useI18n } from "../i18n/I18nContext";
import Avatar from "./Avatar";
import PreferencesControls from "./PreferencesControls";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const { open, toggle, close, rootRef, buttonRef } = useDropdown();
  const navigate = useNavigate();

  if (!user) return null;

  async function handleLogout() {
    close();
    await logout();
    navigate("/");
  }

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="user-button"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        onClick={toggle}
      >
        <Avatar name={user.name} src={user.avatarUrl} size={32} />
        <span className="user-name">{user.name}</span>
        <svg className="user-chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div id="user-menu-panel" className="user-panel">
          <div className="user-panel-head">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>

          <Link to="/profile">{t("menu.profile")}</Link>
          <Link to="/settings">{t("menu.settings")}</Link>

          <div className="user-panel-section">
            <PreferencesControls idPrefix="menu" />
          </div>

          <div className="user-panel-footer">
            <button type="button" onClick={handleLogout}>
              {t("menu.logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
