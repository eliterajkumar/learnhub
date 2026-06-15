import { Router } from "express";
import {
  listUsers,
  getUser,
  updateUserRole,
  deleteUser,
  updateRoleSchema,
} from "../controllers/user.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.use(authenticateUser, authorizeRoles("ADMIN"));
router.get("/", listUsers);
router.get("/:id", getUser);
router.patch("/:id/role", validateBody(updateRoleSchema), updateUserRole);
router.delete("/:id", deleteUser);

export default router;
