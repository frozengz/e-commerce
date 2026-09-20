import { useDropdown } from "../hooks/useDropdown";
import { useI18n } from "../i18n/I18nContext";
import PreferencesControls from "./PreferencesControls";

/** Меню темы и языка для гостей (у авторизованных эти переключатели внутри меню пользователя). */
export default function PreferencesMenu() {
  const { t } = useI18n();
  const { open, toggle, rootRef, buttonRef } = useDropdown();

  return (
    <div className="user-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-expanded={open}
        aria-controls="prefs-menu-panel"
        onClick={toggle}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M2 5h6M12 5h4M2 13h2M8 13h8" />
          <circle cx="10" cy="5" r="2" />
          <circle cx="6" cy="13" r="2" />
        </svg>
        <span className="icon-button-label">{t("prefs.title")}</span>
      </button>

      {open && (
        <div id="prefs-menu-panel" className="user-panel">
          <div className="user-panel-section user-panel-section-first">
            <PreferencesControls idPrefix="guest" />
          </div>
        </div>
      )}
    </div>
  );
}
