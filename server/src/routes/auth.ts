import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "../db/pool";
import { findUserByEmail, findUserById, toPublicUser, type UserRow } from "../db/users";
import { sendError } from "../lib/http";
import { emailSchema, fieldErrors, isUniqueViolation, nameSchema, passwordSchema } from "../lib/validation";
import {
  COOKIE_NAME,
  clearCookieOptions,
  cookieOptions,
  requireAuth,
  signToken,
} from "../middleware/auth";

const router = Router();

const BCRYPT_ROUNDS = 12;
// Хэш-заглушка: выравнивает время ответа, когда пользователь не найден
const DUMMY_HASH = bcrypt.hashSync("placeholder-password", BCRYPT_ROUNDS);

const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: "password_required", invalid_type_error: "password_required" })
    .min(1, "password_required"),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: "too_many_requests" },
});

router.post("/register", authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 400, "validation_failed", fieldErrors(parsed.error));
      return;
    }

    const { name, email, password } = parsed.data;

    const existing = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
    if (existing.rowCount) {
      sendError(res, 409, "validation_failed", { email: "email_taken" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const { rows } = await pool.query<Omit<UserRow, "avatar_updated_at">>(
      `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
       RETURNING id, name, email, password_hash, created_at`,
      [name, email, passwordHash],
    );
    const user: UserRow = { ...rows[0], avatar_updated_at: null };

    res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
    res.status(201).json({ user: toPublicUser(user) });
  } catch (err) {
    if (isUniqueViolation(err)) {
      sendError(res, 409, "validation_failed", { email: "email_taken" });
      return;
    }
    next(err);
  }
});

router.post("/login", authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 400, "validation_failed", fieldErrors(parsed.error));
      return;
    }

    const { email, password } = parsed.data;

    const user = await findUserByEmail(email);

    const passwordMatches = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !passwordMatches) {
      sendError(res, 401, "invalid_credentials");
      return;
    }

    res.cookie(COOKIE_NAME, signToken(user.id), cookieOptions);
    res.json({ user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.userId as number);

    if (!user) {
      res.clearCookie(COOKIE_NAME, clearCookieOptions);
      sendError(res, 401, "user_not_found");
      return;
    }

    res.json({ user: toPublicUser(user) });
  } catch (err) {
    next(err);
  }
});

export default router;
