import type { NextFunction, Request, Response } from "express";
import { jwtService } from "../services/jwtService.js";

export type AuthedRequest = Request;

export const requireAuth = (
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Missing authorization header" });
    return;
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = jwtService.verifyAccess(token);
    if (payload.sessionId !== req.sessionId) {
      res.status(401).json({ message: "Session mismatch" });
      return;
    }
    req.auth = payload;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
