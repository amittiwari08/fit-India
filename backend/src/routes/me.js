import { Router } from "express";
import { toUser, updateUser } from "../users.js";
import { profileSchema } from "../validation.js";

export const meRoutes = (db) => {
  const router = Router();
  router.get("/", (req, res) => res.json(toUser(req.user)));
  router.patch("/", (req, res) => {
    res.json(updateUser(db, req.user.id, profileSchema.parse(req.body)));
  });
  return router;
};
