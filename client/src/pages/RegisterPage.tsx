import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";
import { errorCode } from "../lib/errors";

export default function RegisterPage() {
  const { register } = useAuth();
  const { t, tError } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  usePageTitle(t("register.title"));

  const fieldError = (field: string) => (errors[field] ? tError(errors[field]) : undefined);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (password !== confirmPassword) {
      setErrors({ confirmPassword: "passwords_mismatch" });
      return;
    }

    setPending(true);
    setErrors({});

    try {
      // После успешной регистрации GuestRoute сам перенаправит пользователя в профиль
      await register({ name, email, password });
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fieldErrors : {});
      setFormError(errorCode(err));
      setPending(false);
    }
  }

  return (
    <div className="container auth">
      <div className="auth-intro">
        <h1>{t("register.title")}</h1>
        <p>{t("register.intro")}</p>
      </div>

      <div className="panel">
        <form className="form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <p className="form-error" role="alert">
              {tError(formError)}
            </p>
          )}

          <FormField
            id="name"
            name="name"
            type="text"
            label={t("field.name")}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={fieldError("name")}
            required
          />

          <FormField
            id="email"
            name="email"
            type="email"
            label={t("field.email")}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldError("email")}
            required
          />

          <FormField
            id="password"
            name="password"
            type="password"
            label={t("field.password")}
            hint={t("field.passwordHint")}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldError("password")}
            required
          />

          <FormField
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label={t("field.confirmPassword")}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldError("confirmPassword")}
            required
          />

          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? t("register.pending") : t("register.submit")}
          </button>
        </form>

        <p className="form-footer">
          {t("register.haveAccount")} <Link to="/login">{t("register.loginLink")}</Link>
        </p>
      </div>
    </div>
  );
}
