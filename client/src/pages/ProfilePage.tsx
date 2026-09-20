import { Link, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { t, formatDate } = useI18n();
  const navigate = useNavigate();

  usePageTitle(t("profile.title"));

  if (!user) return null; // ProtectedRoute уже гарантирует наличие пользователя

  const registeredAt = formatDate(user.createdAt, { day: "numeric", month: "long", year: "numeric" });

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="container profile">
      <div className="profile-head">
        <Avatar name={user.name} src={user.avatarUrl} size={88} />
        <h1>{t("profile.greeting", { name: user.name })}</h1>
      </div>

      <dl className="details">
        <div>
          <dt>{t("profile.detail.name")}</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt>{t("profile.detail.email")}</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>{t("profile.detail.registered")}</dt>
          <dd>{registeredAt}</dd>
        </div>
      </dl>

      <div className="profile-actions">
        <Link to="/settings" className="btn btn-primary">
          {t("profile.settingsButton")}
        </Link>
        <button type="button" className="btn btn-outline" onClick={handleLogout}>
          {t("profile.logout")}
        </button>
      </div>
    </div>
  );
}
