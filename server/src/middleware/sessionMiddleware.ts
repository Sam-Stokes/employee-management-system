import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { userModel } from "../models/userModel.js";
import { seedSession } from "../seed/seed.js";
import { SESSION_TTL_MS, getExpiresAt } from "../utils/sessionTtl.js";

export const sessionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existingId = req.cookies?.[env.sessionCookieName];

    let sessionId = existingId;
    const isFresh =
      existingId && (await userModel.exists({ sessionId: existingId }));

    if (!isFresh) {
      sessionId = crypto.randomUUID();
      await seedSession(sessionId, getExpiresAt());
    }

    res.cookie(env.sessionCookieName, sessionId as string, {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: env.nodeEnv === "production" ? "none" : "lax",
      path: "/",
      maxAge: SESSION_TTL_MS,
    });

    req.sessionId = sessionId as string;
    next();
  } catch (err) {
    next(err);
  }
};
