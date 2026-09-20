import { useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useI18n } from "../i18n/I18nContext";
import { cropToBlob } from "../lib/cropImage";
import { errorCode } from "../lib/errors";

type AvatarCropperProps = {
  imageSrc: string;
  onCancel: () => void;
  /** Получает готовый обрезанный файл. Если бросит ошибку — её текст покажется в окне. */
  onConfirm: (image: Blob) => Promise<void>;
};

export default function AvatarCropper({ imageSrc, onCancel, onConfirm }: AvatarCropperProps) {
  const { t, tError } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Нативный <dialog>: браузер сам ловит фокус внутри окна и блокирует остальную страницу
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  async function handleSave() {
    if (!area) return;
    setSaving(true);
    setError(null);

    try {
      const image = await cropToBlob(imageSrc, area);
      await onConfirm(image);
    } catch (err) {
      setError(errorCode(err));
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="crop-title"
      onCancel={(event) => {
        // Escape закрывает окно, но не во время сохранения
        event.preventDefault();
        if (!saving) onCancel();
      }}
    >
      <h2 id="crop-title">{t("crop.title")}</h2>

      <div className="crop-area">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>

      <label className="zoom">
        <span>{t("crop.zoom")}</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
        />
      </label>
      <p className="modal-hint">{t("crop.hint")}</p>

      {error && (
        <p className="form-error" role="alert">
          {tError(error)}
        </p>
      )}

      <div className="modal-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={saving}>
          {t("crop.cancel")}
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!area || saving}>
          {saving ? t("crop.saving") : t("crop.save")}
        </button>
      </div>
    </dialog>
  );
}
