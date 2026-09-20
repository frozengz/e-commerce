import { useState, type FormEvent } from "react";
import { api, ApiError } from "../../api";
import { useI18n } from "../../i18n/I18nContext";
import { errorCode } from "../../lib/errors";
import FormField from "../FormField";

export default function PasswordSection() {
  const { t, tError } = useI18n();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  const fieldError = (field: string) => (errors[field] ? tError(errors[field]) : undefined);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: "passwords_mismatch" });
      return;
    }

    setPending(true);
    setErrors({});

    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fieldErrors : {});
      setFormError(errorCode(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="settings-section" aria-labelledby="password-title">
      <div className="settings-head">
        <h2 id="password-title">{t("settings.password.title")}</h2>
        <p>{t("settings.password.desc")}</p>
      </div>

      <div className="settings-body">
        <form className="form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <p className="form-error" role="alert">
              {tError(formError)}
            </p>
          )}
          {saved && (
            <p className="form-success" role="status">
              {t("settings.password.saved")}
            </p>
          )}

          <FormField
            id="pw-current"
            name="currentPassword"
            type="password"
            label={t("field.currentPassword")}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={fieldError("currentPassword")}
            required
          />

          <FormField
            id="pw-new"
            name="newPassword"
            type="password"
            label={t("field.newPassword")}
            hint={t("field.passwordHint")}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={fieldError("newPassword")}
            required
          />

          <FormField
            id="pw-confirm"
            name="confirmPassword"
            type="password"
            label={t("field.confirmNewPassword")}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldError("confirmPassword")}
            required
          />

          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? t("settings.password.saving") : t("settings.password.submit")}
          </button>
        </form>
      </div>
    </section>
  );
}
