import { Router } from "express";
import {
  register,
  login,
  me,
  registerSchema,
  loginSchema,
} from "../controllers/auth.controller";
import { validateBody } from "../middlewares/validate";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();
router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.get("/me", authenticateUser, me);

export default router;
