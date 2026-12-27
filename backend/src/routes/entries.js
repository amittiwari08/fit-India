import { randomUUID } from "node:crypto";
import { Router } from "express";
import { HttpError } from "../errors.js";

// Food, activities and expenses are all dated lists owned by one person, so
// they share these routes. `table` and `columns` come from app.js, never from a request.
export const entryRoutes = (db, { table, schema, columns }) => {
  const router = Router();
  const fields = Object.keys(columns);

  const toEntry = (row) => ({
    id: row.id,
    ...Object.fromEntries(fields.map((field) => [field, row[columns[field]]])),
    createdAt: row.created_at,
  });

  router.get("/", (req, res) => {
    const rows = db
      .prepare(`SELECT * FROM ${table} WHERE user_id = ? ORDER BY date, created_at`)
      .all(req.user.id);
    res.json(rows.map(toEntry));
  });

  router.post("/", (req, res) => {
    const entry = schema.parse(req.body);
    const names = ["id", "user_id", "created_at", ...fields.map((field) => columns[field])];
    const row = db
      .prepare(
        `INSERT INTO ${table} (${names.join(", ")})
         VALUES (${names.map(() => "?").join(", ")}) RETURNING *`,
      )
      .get(
        randomUUID(),
        req.user.id,
        new Date().toISOString(),
        ...fields.map((field) => entry[field]),
      );
    res.status(201).json(toEntry(row));
  });

  router.delete("/:id", (req, res) => {
    const { changes } = db
      .prepare(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`)
      .run(req.params.id, req.user.id);
    if (!changes) throw new HttpError(404, "Entry not found");
    res.status(204).end();
  });

  return router;
};
