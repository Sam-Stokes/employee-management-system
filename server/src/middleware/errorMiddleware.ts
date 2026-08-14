import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export const notFoundHandler = (req: Request, res: Response) => {
  res
    .status(404)
    .json({ message: `Route not found: ${req.method} ${req.path}` });
};

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  void req;
  void next;

  const isProd = env.nodeEnv === "production";

  const message = err instanceof Error ? err.message : "Unexpected error";

  res.status(500).json({
    message: isProd ? "Internal server error" : message,
    ...(isProd
      ? {}
      : {
          debug:
            err instanceof Error
              ? { name: err.name, stack: err.stack }
              : { value: String(err) },
        }),
  });
};
