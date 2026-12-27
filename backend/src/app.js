import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { errorHandler, HttpError } from "./errors.js";
import { authRoutes } from "./routes/auth.js";
import { entryRoutes } from "./routes/entries.js";
import { meRoutes } from "./routes/me.js";
import { requireUser } from "./sessions.js";
import { activitySchema, expenseSchema, foodSchema } from "./validation.js";

export const createApp = async (db, options = {}) => {
  const app = express();
  app.set("trust proxy", config.trustProxy);
  app.use(
    helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }),
  );
  app.use(express.json({ limit: "50kb" }), cookieParser());

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", await authRoutes(db, options));

  const signedIn = requireUser(db);
  app.use("/api/me", signedIn, meRoutes(db));
  app.use(
    "/api/foods",
    signedIn,
    entryRoutes(db, {
      table: "food_logs",
      schema: foodSchema,
      columns: { name: "name", calories: "calories", mealType: "meal_type", date: "date" },
    }),
  );
  app.use(
    "/api/activities",
    signedIn,
    entryRoutes(db, {
      table: "activity_logs",
      schema: activitySchema,
      columns: { name: "name", duration: "duration", calories: "calories", date: "date" },
    }),
  );
  app.use(
    "/api/expenses",
    signedIn,
    entryRoutes(db, {
      table: "expenses",
      schema: expenseSchema,
      columns: { meal: "meal", amount: "amount", date: "date" },
    }),
  );
  app.use("/api", () => {
    throw new HttpError(404, "Not found");
  });

  // Once the frontend is built, this one server runs the whole app.
  const indexFile = path.join(config.frontendDist, "index.html");
  if (fs.existsSync(indexFile)) {
    app.use(express.static(config.frontendDist));
    app.get("/{*path}", (_req, res) => res.sendFile(indexFile));
  }

  app.use(errorHandler);
  return app;
};
