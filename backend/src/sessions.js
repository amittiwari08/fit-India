import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { hashToken, newToken } from "./security.js";

const COOKIE = "fit_session";
const lifetime = config.sessionDays * 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: config.cookieSecure,
  path: "/",
};

export const startSession = (db, res, userId) => {
  const token = newToken();
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    Date.now() + lifetime,
  );
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: lifetime });
};

export const endSession = (db, req, res) => {
  const token = req.cookies[COOKIE];
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  res.clearCookie(COOKIE, cookieOptions);
};

export const requireUser = (db) => (req, _res, next) => {
  const token = req.cookies[COOKIE];
  const row =
    token &&
    db
      .prepare(
        `SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
      )
      .get(hashToken(token), Date.now());
  if (!row) throw new HttpError(401, "Please sign in");
  req.user = row;
  next();
};
