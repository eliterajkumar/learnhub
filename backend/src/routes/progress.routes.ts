import { Router } from "express";
import {
  completeLesson,
  getProgress,
  completeSchema,
} from "../controllers/progress.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.post(
  "/complete",
  authenticateUser,
  authorizeRoles("STUDENT"),
  validateBody(completeSchema),
  completeLesson
);
router.get("/:courseId", authenticateUser, getProgress);

export default router;
