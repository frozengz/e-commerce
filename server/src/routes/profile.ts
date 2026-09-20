import bcrypt from "bcryptjs";
import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "../db/pool";
import { findUserById, toPublicUser } from "../db/users";
import { sendError } from "../lib/http";
import { emailSchema, fieldErrors, isUniqueViolation, nameSchema, passwordSchema } from "../lib/validation";
import { requireAuth } from "../middleware/auth";

const router = Router();
router.use(requireAuth);

const BCRYPT_ROUNDS = 12;
const MAX_AVATAR_BYTES = 1024 * 1024; // после обрезки на клиенте файл весит десятки КБ

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: "too_many_requests" },
});

const profileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  currentPassword: z.string().optional(),
});

const passwordChangeSchema = z.object({
  currentPassword: z
    .string({ required_error: "current_password_required", invalid_type_error: "current_password_required" })
    .min(1, "current_password_required"),
  newPassword: passwordSchema,
});

// ---------- имя и email ----------
router.patch("/", limiter, async (req, res, next) => {
  try {
    const userId = req.userId as number;

    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 400, "validation_failed", fieldErrors(parsed.error));
      return;
    }

    const { name, email, currentPassword } = parsed.data;

    const user = await findUserById(userId);
    if (!user) {
      sendError(res, 401, "user_not_found");
      return;
    }

    // Смена email — чувствительная операция: подтверждаем текущим паролем
    if (email !== user.email) {
      if (!currentPassword) {
        sendError(res, 400, "validation_failed", { currentPassword: "current_password_required_for_email" });
        return;
      }

      const passwordMatches = await bcrypt.compare(currentPassword, user.password_hash);
      if (!passwordMatches) {
        sendError(res, 403, "validation_failed", { currentPassword: "current_password_incorrect" });
        return;
      }

      const taken = await pool.query("SELECT 1 FROM users WHERE email = $1 AND id <> $2", [email, userId]);
      if (taken.rowCount) {
        sendError(res, 409, "validation_failed", { email: "email_taken" });
        return;
      }
    }

    await pool.query("UPDATE users SET name = $1, email = $2 WHERE id = $3", [name, email, userId]);

    const updated = await findUserById(userId);
    res.json({ user: toPublicUser(updated!) });
  } catch (err) {
    if (isUniqueViolation(err)) {
      sendError(res, 409, "validation_failed", { email: "email_taken" });
      return;
    }
    next(err);
  }
});

// ---------- пароль ----------
router.put("/password", limiter, async (req, res, next) => {
  try {
    const parsed = passwordChangeSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 400, "validation_failed", fieldErrors(parsed.error));
      return;
    }

    const { currentPassword, newPassword } = parsed.data;

    const user = await findUserById(req.userId as number);
    if (!user) {
      sendError(res, 401, "user_not_found");
      return;
    }

    const passwordMatches = await bcrypt.compare(currentPassword, user.password_hash);
    if (!passwordMatches) {
      sendError(res, 403, "validation_failed", { currentPassword: "current_password_incorrect" });
      return;
    }

    if (newPassword === currentPassword) {
      sendError(res, 400, "validation_failed", { newPassword: "new_password_same" });
      return;
    }

    const hash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [hash, user.id]);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// ---------- аватар ----------
type ImageMime = "image/jpeg" | "image/png" | "image/webp";

// Не доверяем заголовку Content-Type: проверяем сигнатуру файла
function detectImageType(buf: Buffer): ImageMime | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  return null;
}

const avatarBody = express.raw({
  type: ["image/jpeg", "image/png", "image/webp"],
  limit: MAX_AVATAR_BYTES,
});

router.get("/avatar", async (req, res, next) => {
  try {
    const { rows } = await pool.query<{ data: Buffer; mime: string }>(
      "SELECT data, mime FROM user_avatars WHERE user_id = $1",
      [req.userId],
    );

    if (!rows[0]) {
      sendError(res, 404, "avatar_not_found");
      return;
    }

    // В URL есть версия (?v=...), поэтому после замены фото браузер запросит новый файл
    res.set({ "Content-Type": rows[0].mime, "Cache-Control": "private, max-age=86400" });
    res.send(rows[0].data);
  } catch (err) {
    next(err);
  }
});

router.put("/avatar", limiter, avatarBody, async (req, res, next) => {
  try {
    const body: unknown = req.body;

    if (!Buffer.isBuffer(body) || body.length === 0) {
      sendError(res, 415, "image_unsupported_type");
      return;
    }

    const mime = detectImageType(body);
    if (!mime) {
      sendError(res, 400, "image_invalid");
      return;
    }

    await pool.query(
      `INSERT INTO user_avatars (user_id, data, mime, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET data = EXCLUDED.data, mime = EXCLUDED.mime, updated_at = NOW()`,
      [req.userId, body, mime],
    );

    const user = await findUserById(req.userId as number);
    res.json({ user: toPublicUser(user!) });
  } catch (err) {
    next(err);
  }
});

router.delete("/avatar", async (req, res, next) => {
  try {
    await pool.query("DELETE FROM user_avatars WHERE user_id = $1", [req.userId]);

    const user = await findUserById(req.userId as number);
    res.json({ user: toPublicUser(user!) });
  } catch (err) {
    next(err);
  }
});

export default router;
