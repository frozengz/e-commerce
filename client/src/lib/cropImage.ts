export type PixelCrop = { x: number; y: number; width: number; height: number };

/** Ошибка обработки изображения. Код переводится через i18n (error.crop_*). */
export class CropError extends Error {
  code: "crop_read_failed" | "crop_canvas_unsupported" | "crop_export_failed";

  constructor(code: CropError["code"]) {
    super(code);
    this.name = "CropError";
    this.code = code;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new CropError("crop_read_failed"));
    image.src = src;
  });
}

/**
 * Вырезает выбранную область и сжимает её до квадрата size×size (JPEG).
 * Так на сервер уходит файл в десятки килобайт, а не оригинал с телефона на несколько мегабайт.
 */
export async function cropToBlob(src: string, area: PixelCrop, size = 256): Promise<Blob> {
  const image = await loadImage(src);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new CropError("crop_canvas_unsupported");

  // JPEG не хранит прозрачность — подкладываем белый фон под PNG/WebP с прозрачными областями
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, size, size);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new CropError("crop_export_failed"))),
      "image/jpeg",
      0.9,
    );
  });
}
