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
    // Test-only escape hatch: when running under `node --test` / `tsx --test`
    // the harness mounts this router behind a shim that pre-populates
    // `req.user`, and we skip Clerk lookup. This branch is gated on
    // NODE_ENV === "test" so a misconfigured production middleware can never
    // accidentally trust a pre-set req.user.
    if (process.env.NODE_ENV === "test" && req.user) {
      next();
      return;
    }
    const auth = getAuth(req);
    const clerkSub = auth?.sessionClaims?.sub ?? auth?.userId;
    if (!clerkSub) {
      res.status(401).json({ error: "unauthorized" });
      return;
    }

    const user = await upsertByExternalId(`clerk:${clerkSub}`);
    if (!user) {
      res.status(500).json({ error: "user_upsert_failed" });
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    req.log.error({ err }, "auth middleware failed");
    res.status(500).json({ error: "auth_failed" });
  }
}
