import type { Response } from "express";

export type FieldErrors = Record<string, string>;

/**
 * Единый формат ошибок API: { code, errors? }.
 * Сервер не знает языка интерфейса — тексты по кодам подставляет клиент,
 * поэтому новый язык добавляется без изменений на сервере.
 */
export function sendError(res: Response, status: number, code: string, errors?: FieldErrors): void {
  res.status(status).json(errors ? { code, errors } : { code });
}
