import { useEffect } from "react";
import { useI18n } from "../i18n/I18nContext";

/** Заголовок вкладки: «Страница — Название сайта». Обновляется при смене языка. */
export function usePageTitle(title?: string): void {
  const { t } = useI18n();
  const siteName = t("site.name");

  useEffect(() => {
    document.title = title ? `${title} — ${siteName}` : siteName;
  }, [title, siteName]);
}
