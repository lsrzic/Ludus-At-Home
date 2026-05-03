import app from "./app";
import { logger } from "./lib/logger";
import { seedSystemExercises } from "./lib/exercisesSeed";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  // Best-effort seed of the system exercise catalog. Idempotent and safe to
  // re-run; user-owned exercises are untouched.
  seedSystemExercises().catch((e) => logger.error({ err: e }, "seed failed"));
});
