import { Router } from "express";
import { submitQuiz, submitQuizSchema } from "../controllers/quiz.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.post(
  "/:id/submit",
  authenticateUser,
  authorizeRoles("STUDENT"),
  validateBody(submitQuizSchema),
  submitQuiz
);

export default router;
