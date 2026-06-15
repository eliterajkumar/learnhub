import { Router } from "express";
import {
  adminReport,
  instructorReport,
  managerReport,
} from "../controllers/report.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

router.get("/admin", authenticateUser, authorizeRoles("ADMIN"), adminReport);
router.get("/instructor", authenticateUser, authorizeRoles("INSTRUCTOR", "ADMIN"), instructorReport);
router.get("/manager", authenticateUser, authorizeRoles("MANAGER"), managerReport);

export default router;
