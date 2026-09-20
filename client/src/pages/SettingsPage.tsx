import AppearanceSection from "../components/settings/AppearanceSection";
import AvatarSection from "../components/settings/AvatarSection";
import PasswordSection from "../components/settings/PasswordSection";
import ProfileSection from "../components/settings/ProfileSection";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";

export default function SettingsPage() {
  const { t } = useI18n();
  usePageTitle(t("settings.title"));

  return (
    <div className="container settings">
      <h1>{t("settings.title")}</h1>
      <AvatarSection />
      <ProfileSection />
      <PasswordSection />
      <AppearanceSection />
    </div>
  );
}
