import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/auth";
import { dismissFirstFreezeNote, getStreakSummary } from "../lib/streak";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/streak", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const summary = await getStreakSummary(userId);
    if (!summary) { res.status(404).json({ error: "no_profile" }); return; }
    res.json(summary);
  } catch (err) { next(err); }
});

router.post("/streak/dismiss-first-freeze", async (req, res, next) => {
  try {
    const userId = req.user!.id;
    await dismissFirstFreezeNote(userId);
    res.status(204).end();
  } catch (err) { next(err); }
});

export default router;
