import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { api } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../i18n/I18nContext";
import type { TranslationKey } from "../../i18n/locales/ru";
import { errorCode } from "../../lib/errors";
import Avatar from "../Avatar";
import AvatarCropper from "../AvatarCropper";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SOURCE_BYTES = 10 * 1024 * 1024;

// Храним ключ/код, а не готовый текст — тогда сообщение переводится заново при смене языка
type Message = { kind: "success"; key: TranslationKey } | { kind: "error"; code: string };

export default function AvatarSection() {
  const { user, updateUser } = useAuth();
  const { t, tError } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [removing, setRemoving] = useState(false);

  // Освобождаем память, когда временная ссылка на выбранный файл больше не нужна
  useEffect(() => {
    return () => {
      if (cropSrc) URL.revokeObjectURL(cropSrc);
    };
  }, [cropSrc]);

  if (!user) return null;

  function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // чтобы можно было выбрать тот же файл ещё раз
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setMessage({ kind: "error", code: "image_type_not_supported" });
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setMessage({ kind: "error", code: "image_source_too_large" });
      return;
    }

    setMessage(null);
    setCropSrc(URL.createObjectURL(file));
  }

  async function handleConfirm(image: Blob) {
    const { user: updated } = await api.uploadAvatar(image);
    updateUser(updated);
    setCropSrc(null);
    setMessage({ kind: "success", key: "settings.avatar.updated" });
  }

  async function handleRemove() {
    setRemoving(true);
    setMessage(null);

    try {
      const { user: updated } = await api.deleteAvatar();
      updateUser(updated);
      setMessage({ kind: "success", key: "settings.avatar.removed" });
    } catch (err) {
      setMessage({ kind: "error", code: errorCode(err) });
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="settings-section" aria-labelledby="avatar-title">
      <div className="settings-head">
        <h2 id="avatar-title">{t("settings.avatar.title")}</h2>
        <p>{t("settings.avatar.desc")}</p>
      </div>

      <div className="settings-body">
        <div className="avatar-row">
          <Avatar name={user.name} src={user.avatarUrl} size={96} />

          <div className="avatar-actions">
            <button type="button" className="btn btn-outline" onClick={() => inputRef.current?.click()}>
              {user.avatarUrl ? t("settings.avatar.change") : t("settings.avatar.upload")}
            </button>
            {user.avatarUrl && (
              <button type="button" className="btn btn-text" onClick={handleRemove} disabled={removing}>
                {removing ? t("settings.avatar.removing") : t("settings.avatar.remove")}
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              hidden
              data-testid="avatar-input"
              onChange={handleFileChosen}
            />
          </div>
        </div>

        {message && (
          <p
            className={message.kind === "success" ? "form-success" : "form-error"}
            role={message.kind === "success" ? "status" : "alert"}
          >
            {message.kind === "success" ? t(message.key) : tError(message.code)}
          </p>
        )}
      </div>

      {cropSrc && <AvatarCropper imageSrc={cropSrc} onCancel={() => setCropSrc(null)} onConfirm={handleConfirm} />}
    </section>
  );
}
