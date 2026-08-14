import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProd = nodeEnv === "production";

const getEnv = (key: string) => {
  return process.env[key];
};

const requireEnv = (key: string) => {
  const value = getEnv(key);
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const numberEnv = (key: string, fallback: number) => {
  const raw = getEnv(key);
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n))
    throw new Error(`Invalid number for environment variable: ${key}`);
  return n;
};

const stringEnv = (key: string, fallback: string) => {
  const raw = getEnv(key);
  if (raw) return raw;
  if (isProd) return requireEnv(key);
  return fallback;
};

// Like stringEnv, but the fallback is always a safe, non-secret default —
// never required just because NODE_ENV=production.
const optionalStringEnv = (key: string, fallback: string) => {
  return getEnv(key) || fallback;
};

export const env = {
  nodeEnv,
  mongoDbUri: stringEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/ems"),
  jwtSecret: stringEnv("JWT_SECRET", "change_me"),
  refreshJwtSecret: stringEnv("REFRESH_JWT_SECRET", "change_me_refresh"),
  accessTokenExpiresIn: optionalStringEnv("ACCESS_TOKEN_EXPIRES_IN", "15m"),
  refreshTokenExpiresIn: optionalStringEnv("REFRESH_TOKEN_EXPIRES_IN", "7d"),
  refreshCookieName: optionalStringEnv("REFRESH_COOKIE_NAME", "ems_refresh"),
  port: isProd ? numberEnv("PORT", 0) : numberEnv("PORT", 4001),
  clientOrigin: stringEnv("CLIENT_ORIGIN", "http://localhost:5173"),
  sessionCookieName: optionalStringEnv("SESSION_COOKIE_NAME", "ems_session"),
  sessionTtlHours: numberEnv("SESSION_TTL_HOURS", 4),
};
