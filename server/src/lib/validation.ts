import { z } from "zod";

// В сообщениях схем лежат коды ошибок (а не готовые тексты) — их переводит клиент.

export const nameSchema = z
  .string({ required_error: "name_required", invalid_type_error: "name_required" })
  .trim()
  .min(2, "name_too_short")
  .max(100, "name_too_long");

export const emailSchema = z
  .string({ required_error: "email_required", invalid_type_error: "email_required" })
  .trim()
  .toLowerCase()
  .email("email_invalid")
  .max(255, "email_too_long");

export const passwordSchema = z
  .string({ required_error: "password_required", invalid_type_error: "password_required" })
  .min(8, "password_too_short")
  .max(72, "password_too_long");

const CODE_PATTERN = /^[a-z][a-z_]*$/;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    // Стандартные сообщения Zod ("Required", "Expected string…") превращаем в общий код
    const code = CODE_PATTERN.test(issue.message) ? issue.message : "invalid_value";
    if (!result[key]) result[key] = code;
  }
  return result;
}

export function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && err.code === "23505";
}
