import { env } from "../config/env.js";

export const SESSION_TTL_MS = env.sessionTtlHours * 60 * 60 * 1000;

export const getExpiresAt = () => new Date(Date.now() + SESSION_TTL_MS);
