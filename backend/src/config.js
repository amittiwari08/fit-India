import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env"), quiet: true });

const { env } = process;

export const config = {
  port: Number(env.PORT) || 5000,
  databasePath: path.resolve(root, env.DATABASE_PATH || "./data/fit-india.db"),
  sessionDays: Number(env.SESSION_DAYS) || 30,
  cookieSecure: env.COOKIE_SECURE
    ? env.COOKIE_SECURE === "true"
    : env.NODE_ENV === "production",
  trustProxy: Number(env.TRUST_PROXY) || 0,
  frontendDist: path.resolve(root, "../pretty-face-transplant-main/dist"),
};
