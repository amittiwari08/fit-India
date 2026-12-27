import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

export const hashPassword = async (password) => {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
};

export const verifyPassword = async (password, stored) => {
  const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  const candidate = await scryptAsync(password, salt, KEY_LENGTH);
  return timingSafeEqual(candidate, key);
};

export const newToken = () => randomBytes(32).toString("base64url");

// Only the hash is stored, so a leaked database does not leak live sessions.
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");
