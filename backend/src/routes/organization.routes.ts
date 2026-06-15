import { Router } from "express";
import {
  createOrganization,
  getMyOrganization,
  addTeamMember,
  assignCourse,
  listAssignedCourses,
  createOrgSchema,
  addMemberSchema,
  assignCourseSchema,
} from "../controllers/organization.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.use(authenticateUser, authorizeRoles("MANAGER"));
router.post("/", validateBody(createOrgSchema), createOrganization);
router.get("/me", getMyOrganization);
router.post("/members", validateBody(addMemberSchema), addTeamMember);
router.post("/assign-course", validateBody(assignCourseSchema), assignCourse);
router.get("/assigned-courses", listAssignedCourses);

export default router;
