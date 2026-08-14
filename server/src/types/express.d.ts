import type { AuthTokenPayload } from "../services/jwtService.js";

declare global {
  namespace Express {
    interface Request {
      sessionId: string;
      auth?: AuthTokenPayload;
    }
  }
}

export {};
