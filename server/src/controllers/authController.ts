import type { Request, Response } from "express";
import { z } from "zod";
import { userModel } from "../models/userModel.js";
import { passwordService } from "../services/passwordService.js";
import { jwtService } from "../services/jwtService.js";
import { env } from "../config/env.js";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({});

export const authController = {
  login: async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ message: "Invalid request", issues: parsed.error.flatten() });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await userModel.findOne({ email, sessionId: req.sessionId });
    if (!user) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const ok = await passwordService.verify(
      parsed.data.password,
      user.passwordHash,
    );
    if (!ok) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }

    const accessToken = jwtService.signAccess({
      sub: user._id.toString(),
      role: user.role,
      employeeId: user.employeeId?.toString(),
      sessionId: req.sessionId,
    });

    const refreshToken = jwtService.signRefresh({
      sub: user._id.toString(),
      role: user.role,
      employeeId: user.employeeId?.toString(),
      sessionId: req.sessionId,
    });

    res.cookie(env.refreshCookieName, refreshToken, {
      httpOnly: true,
      secure: env.nodeEnv === "production",
      sameSite: env.nodeEnv === "production" ? "none" : "lax",
      path: "/auth/refresh",
    });

    res.json({
      token: accessToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        employeeId: user.employeeId?.toString(),
      },
    });
  },

  refresh: async (req: Request, res: Response) => {
    const parsed = refreshSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid request" });
      return;
    }

    const token = req.cookies?.[env.refreshCookieName];
    if (!token) {
      res.status(401).json({ message: "Missing refresh token" });
      return;
    }

    try {
      const payload = jwtService.verifyRefresh(token);
      if (payload.sessionId !== req.sessionId) {
        res.status(401).json({ message: "Session mismatch" });
        return;
      }
      const accessToken = jwtService.signAccess({
        sub: payload.sub,
        role: payload.role,
        employeeId: payload.employeeId,
        sessionId: req.sessionId,
      });
      res.json({ token: accessToken });
    } catch {
      res.status(401).json({ message: "Invalid or expired refresh token" });
    }
  },

  logout: async (req: Request, res: Response) => {
    res.clearCookie(env.refreshCookieName, { path: "/auth/refresh" });
    res.status(204).send();
  },
};
