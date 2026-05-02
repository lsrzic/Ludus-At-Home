import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import router from "./routes";
import { logger } from "./lib/logger";
import { errorHandler } from "./middlewares/error";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return { id: req.id, method: req.method, url: req.url?.split("?")[0] };
      },
      res(res) {
        return { statusCode: res.statusCode };
      },
    },
  }),
);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

// Build a strict allowlist of origins permitted to send credentialed
// requests. Reflecting arbitrary origins (`origin: true`) while
// `credentials: true` is set would let any third-party site read
// authenticated responses on behalf of the logged-in user, so we never
// use that in production. We accept:
//   - the Replit dev preview proxy ($REPLIT_DEV_DOMAIN)
//   - the Expo dev domain ($REPLIT_EXPO_DEV_DOMAIN)
//   - every published domain in $REPLIT_DOMAINS (comma-separated)
//   - any extra origins listed in $CORS_ALLOWED_ORIGINS
const corsAllowlist = new Set<string>();
const addOrigin = (host?: string | null) => {
  if (!host) return;
  const trimmed = host.trim();
  if (!trimmed) return;
  corsAllowlist.add(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
};
addOrigin(process.env.REPLIT_DEV_DOMAIN);
addOrigin(process.env.REPLIT_EXPO_DEV_DOMAIN);
for (const d of (process.env.REPLIT_DOMAINS ?? "").split(",")) addOrigin(d);
for (const d of (process.env.CORS_ALLOWED_ORIGINS ?? "").split(",")) addOrigin(d);

app.use(
  cors({
    credentials: true,
    origin: (origin, cb) => {
      // Same-origin / non-browser callers (curl, native fetch) send no
      // Origin header; allow them through so the mobile app and server
      // health probes keep working.
      if (!origin) return cb(null, true);
      if (corsAllowlist.has(origin)) return cb(null, true);
      return cb(null, false);
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

app.use("/api", router);

app.use(errorHandler);

export default app;
