import { Router } from "express";
import {
  aiStatus,
  tutor,
  summary,
  notes,
  learningPath,
  tutorSchema,
  summarySchema,
  notesSchema,
  learningPathSchema,
} from "../controllers/ai.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.use(authenticateUser);
router.get("/status", aiStatus);
router.post("/tutor", validateBody(tutorSchema), tutor);
router.post("/summary", validateBody(summarySchema), summary);
router.post("/notes", validateBody(notesSchema), notes);
router.post("/learning-path", validateBody(learningPathSchema), learningPath);

export default router;
