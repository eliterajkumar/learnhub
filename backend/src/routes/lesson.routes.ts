import { Router } from "express";
import {
  updateLesson,
  deleteLesson,
  updateLessonSchema,
} from "../controllers/lesson.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(updateLessonSchema),
  updateLesson
);
router.delete("/:id", authenticateUser, authorizeRoles("INSTRUCTOR", "ADMIN"), deleteLesson);

export default router;
