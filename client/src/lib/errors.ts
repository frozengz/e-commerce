import { ApiError } from "../api";
import { CropError } from "./cropImage";

/** Достаёт код ошибки, который затем переводится через tError() */
export function errorCode(err: unknown): string {
  if (err instanceof ApiError || err instanceof CropError) return err.code;
  return "unknown";
}
