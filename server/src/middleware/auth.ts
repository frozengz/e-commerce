import type { CookieOptions, NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { sendError } from "../lib/http";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export const COOKIE_NAME = "token";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.isProd,
  path: "/",
};

export const cookieOptions: CookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const clearCookieOptions: CookieOptions = baseCookieOptions;

export function signToken(userId: number): string {
  return jwt.sign({}, config.jwtSecret, { subject: String(userId), expiresIn: "7d" });
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token: unknown = req.cookies?.[COOKIE_NAME];

  if (typeof token !== "string" || token.length === 0) {
    sendError(res, 401, "unauthorized");
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (typeof payload === "string" || !payload.sub) {
      throw new Error("Некорректное содержимое токена");
    }
    req.userId = Number(payload.sub);
    next();
  } catch {
    sendError(res, 401, "session_expired");
  }
}
