import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { UserRole } from "../models/userModel.js";

export type AuthTokenPayload = {
  sub: string;
  role: UserRole;
  employeeId?: string;
  sessionId: string;
};

export type RefreshTokenPayload = {
  sub: string;
  role: UserRole;
  employeeId?: string;
  sessionId: string;
};

export const jwtService = {
  signAccess: (payload: AuthTokenPayload) => {
    return jwt.sign(payload, env.jwtSecret as Secret, {
      expiresIn: env.accessTokenExpiresIn as SignOptions["expiresIn"],
    });
  },
  verifyAccess: (token: string) => {
    return jwt.verify(token, env.jwtSecret as Secret) as AuthTokenPayload;
  },
  signRefresh: (payload: RefreshTokenPayload) => {
    return jwt.sign(payload, env.refreshJwtSecret as Secret, {
      expiresIn: env.refreshTokenExpiresIn as SignOptions["expiresIn"],
    });
  },
  verifyRefresh: (token: string) => {
    return jwt.verify(
      token,
      env.refreshJwtSecret as Secret,
    ) as RefreshTokenPayload;
  },
};
