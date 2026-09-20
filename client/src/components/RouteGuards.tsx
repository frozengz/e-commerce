import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../i18n/I18nContext";

type LocationState = { from?: string } | null;

/** Пускает только авторизованных. Остальных отправляет на /login и запоминает, куда они шли. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  if (loading) return <p className="page-status">{t("common.loading")}</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return <Outlet />;
}

/** Страницы входа и регистрации недоступны авторизованным пользователям. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const location = useLocation();

  if (loading) return <p className="page-status">{t("common.loading")}</p>;

  if (user) {
    const from = (location.state as LocationState)?.from ?? "/profile";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
