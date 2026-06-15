import { Router } from "express";
import {
  updateModule,
  deleteModule,
  updateModuleSchema,
} from "../controllers/module.controller";
import { createLesson, createLessonSchema } from "../controllers/lesson.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(updateModuleSchema),
  updateModule
);
router.delete("/:id", authenticateUser, authorizeRoles("INSTRUCTOR", "ADMIN"), deleteModule);

// nested: create lesson under a module
router.post(
  "/:moduleId/lessons",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(createLessonSchema),
  createLesson
);

export default router;
