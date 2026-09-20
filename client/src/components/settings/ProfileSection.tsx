import { useState, type FormEvent } from "react";
import { api, ApiError } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../i18n/I18nContext";
import { errorCode } from "../../lib/errors";
import FormField from "../FormField";

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const { t, tError } = useI18n();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  if (!user) return null;

  const emailChanged = email.trim().toLowerCase() !== user.email;
  const dirty = name.trim() !== user.name || emailChanged;
  const fieldError = (field: string) => (errors[field] ? tError(errors[field]) : undefined);

  function edit<T extends string>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);
    setSaved(false);

    try {
      const { user: updated } = await api.updateProfile({
        name,
        email,
        currentPassword: emailChanged ? currentPassword : undefined,
      });
      updateUser(updated);
      setName(updated.name);
      setEmail(updated.email);
      setCurrentPassword("");
      setSaved(true);
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fieldErrors : {});
      setFormError(errorCode(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="settings-section" aria-labelledby="profile-title">
      <div className="settings-head">
        <h2 id="profile-title">{t("settings.profile.title")}</h2>
        <p>{t("settings.profile.desc")}</p>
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
              {t("settings.profile.saved")}
            </p>
          )}

          <FormField
            id="profile-name"
            name="name"
            type="text"
            label={t("field.name")}
            autoComplete="name"
            value={name}
            onChange={(e) => edit(setName)(e.target.value)}
            error={fieldError("name")}
            required
          />

          <FormField
            id="profile-email"
            name="email"
            type="email"
            label={t("field.email")}
            autoComplete="email"
            value={email}
            onChange={(e) => edit(setEmail)(e.target.value)}
            error={fieldError("email")}
            required
          />

          {emailChanged && (
            <FormField
              id="profile-current-password"
              name="currentPassword"
              type="password"
              label={t("field.currentPassword")}
              hint={t("settings.profile.emailHint")}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => edit(setCurrentPassword)(e.target.value)}
              error={fieldError("currentPassword")}
              required
            />
          )}

          <button type="submit" className="btn btn-primary" disabled={pending || !dirty}>
            {pending ? t("settings.profile.saving") : t("settings.profile.save")}
          </button>
        </form>
      </div>
    </section>
  );
}
