import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, subscriptions } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { freeSubscriptionResponse, subscriptionToResponse } from "../lib/subscription";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/subscription", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const rows = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);
    const sub = rows[0];
    if (!sub) {
      res.json(freeSubscriptionResponse());
      return;
    }
    res.json(subscriptionToResponse(sub));
  } catch (err) {
    next(err);
  }
});

export default router;
