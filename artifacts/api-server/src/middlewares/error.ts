import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    req.log.warn({ issues: err.issues }, "validation error");
    res.status(400).json({ error: "validation_error", issues: err.issues });
    return;
  }
  req.log.error({ err }, "unhandled error");
  res.status(500).json({ error: "internal_error" });
};
