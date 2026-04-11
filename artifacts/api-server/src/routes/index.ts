import { Router, type IRouter } from "express";
import healthRouter from "./health";
import coachInsightRouter from "./coach-insight";

const router: IRouter = Router();

router.use(healthRouter);
router.use(coachInsightRouter);

export default router;
