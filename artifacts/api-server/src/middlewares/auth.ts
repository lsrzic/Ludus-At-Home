import type { NextFunction, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { db, users, type User } from "@workspace/db";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// Dev-only Bearer token bypass. Gated behind an explicit opt-in flag so that
// non-prod environments (Replit dev, ephemeral preview, CI) cannot accidentally
// be left wide open. Set LUDUS_ALLOW_DEV_AUTH=1 only on local developer
// machines or for ad-hoc smoke tests.
const ALLOW_DEV_TOKEN =
  process.env.LUDUS_ALLOW_DEV_AUTH === "1" &&
  process.env.NODE_ENV !== "production";

async function upsertByExternalId(externalId: string): Promise<User | undefined> {
  const existing = await db.select().from(users).where(eq(users.externalId, externalId)).limit(1);
  if (existing[0]) return existing[0];
  const inserted = await db
    .insert(users)
    .values({ externalId })
    .onConflictDoNothing({ target: users.externalId })
    .returning();
  return (
    inserted[0] ??
    (await db.select().from(users).where(eq(users.externalId, externalId)).limit(1))[0]
  );
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // First, try Clerk session (cookies for web, Bearer JWT for native).
    const auth = getAuth(req);
    const clerkId = auth?.sessionClaims?.userId || auth?.userId;
    if (clerkId) {
      const user = await upsertByExternalId(`clerk:${clerkId}`);
      if (!user) {
        res.status(500).json({ error: "user_upsert_failed" });
        return;
      }
      req.user = user;
      next();
      return;
    }

    // Dev fallback: accept `dev-*` bearer tokens to keep existing tooling working
    // in non-prod environments only.
    if (ALLOW_DEV_TOKEN) {
      const authz = req.headers.authorization;
      if (authz?.startsWith("Bearer ")) {
        const token = authz.slice("Bearer ".length).trim();
        if (token.startsWith("dev-")) {
          const user = await upsertByExternalId(token);
          if (user) {
            req.user = user;
            next();
            return;
          }
        }
      }
    }

    res.status(401).json({ error: "unauthorized" });
  } catch (err) {
    req.log.error({ err }, "auth middleware failed");
    res.status(500).json({ error: "auth_failed" });
  }
}
