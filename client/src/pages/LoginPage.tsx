import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../api";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { useI18n } from "../i18n/I18nContext";
import { errorCode } from "../lib/errors";

export default function LoginPage() {
  const { login } = useAuth();
  const { t, tError } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  usePageTitle(t("login.title"));

  const fieldError = (field: string) => (errors[field] ? tError(errors[field]) : undefined);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);

    try {
      // После успешного входа GuestRoute сам перенаправит пользователя
      await login({ email, password });
    } catch (err) {
      setErrors(err instanceof ApiError ? err.fieldErrors : {});
      setFormError(errorCode(err));
      setPending(false);
    }
  }

  return (
    <div className="container auth">
      <div className="auth-intro">
        <h1>{t("login.title")}</h1>
        <p>{t("login.intro")}</p>
      </div>

      <div className="panel">
        <form className="form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <p className="form-error" role="alert">
              {tError(formError)}
            </p>
          )}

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
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldError("password")}
            required
          />

          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? t("login.pending") : t("login.submit")}
          </button>
        </form>

        <p className="form-footer">
          {t("login.noAccount")} <Link to="/register">{t("login.registerLink")}</Link>
        </p>
      </div>
    </div>
  );
}
