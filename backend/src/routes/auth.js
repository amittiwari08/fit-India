import { randomUUID } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { HttpError } from "../errors.js";
import { hashPassword, verifyPassword } from "../security.js";
import { endSession, startSession } from "../sessions.js";
import { toUser } from "../users.js";
import { loginSchema, registerSchema } from "../validation.js";

export const authRoutes = async (db, { authLimit = 20 } = {}) => {
  const router = Router();
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: authLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again in 15 minutes." },
  });
  // Checked when the email is unknown, so both failures take the same time.
  const decoyHash = await hashPassword("no-such-account");
  const findByEmail = (email) => db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  router.post("/register", limiter, async (req, res) => {
    const { username, email, password } = registerSchema.parse(req.body);
    const passwordHash = await hashPassword(password);
    const id = randomUUID();
    const { changes } = db
      .prepare(
        `INSERT INTO users (id, email, username, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING`,
      )
      .run(id, email, username, passwordHash, new Date().toISOString());
    if (!changes) throw new HttpError(409, "An account with this email already exists");
    startSession(db, res, id);
    res.status(201).json(toUser(findByEmail(email)));
  });

  router.post("/login", limiter, async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const row = findByEmail(email);
    const valid = await verifyPassword(password, row?.password_hash ?? decoyHash);
    if (!row || !valid) throw new HttpError(401, "Email or password is incorrect");
    startSession(db, res, row.id);
    res.json(toUser(row));
  });

  router.post("/logout", (req, res) => {
    endSession(db, req, res);
    res.status(204).end();
  });

  return router;
};
