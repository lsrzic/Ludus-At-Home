import { Router, type IRouter } from "express";
import healthRouter from "./health";
import coachInsightRouter from "./coach-insight";
import profileRouter from "./profile";
import workoutsRouter from "./workouts";
import sessionsRouter from "./sessions";
import planRouter from "./plan";
import insightsRouter from "./insights";
import coachRouter from "./coach";
import subscriptionRouter from "./subscription";
import webhooksRouter from "./webhooks";
import exercisesRouter from "./exercises";
import workoutSetsRouter from "./workout-sets";
import streakRouter from "./streak";

const router: IRouter = Router();

router.use(healthRouter);
router.use(webhooksRouter);
// Legacy /coach-insight kept as a thin shim. It is now authenticated and
// builds its reply from the same server-side profile/session/readiness
// context that powers /coach/brief, so older clients see the same
// personalised copy. New clients should call /coach/brief directly.
router.use(coachInsightRouter);
router.use(profileRouter);
router.use(workoutsRouter);
router.use(sessionsRouter);
router.use(planRouter);
router.use(insightsRouter);
router.use(coachRouter);
router.use(subscriptionRouter);
router.use(exercisesRouter);
router.use(workoutSetsRouter);
router.use(streakRouter);

export default router;
