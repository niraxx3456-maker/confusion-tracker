import { Router, type IRouter } from "express";
import healthRouter from "./health";
import confusionsRouter from "./confusions";
import analyticsRouter from "./analytics";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(confusionsRouter);
router.use(analyticsRouter);
router.use(profileRouter);

export default router;
