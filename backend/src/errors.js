import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express recognises error handlers by their four arguments.
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const [issue] = err.issues;
    const field = issue.path.join(".");
    return res.status(400).json({ error: field ? `${field}: ${issue.message}` : issue.message });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: "The request could not be read" });
  }
  console.error(err);
  return res.status(500).json({ error: "Something went wrong on the server" });
};
