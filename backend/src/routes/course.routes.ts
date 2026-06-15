import { Router } from "express";
import {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  createCourseSchema,
  updateCourseSchema,
} from "../controllers/course.controller";
import { createModule, createModuleSchema } from "../controllers/module.controller";
import { enroll } from "../controllers/enrollment.controller";
import { createQuiz, listQuizzes, createQuizSchema } from "../controllers/quiz.controller";
import { issueCertificate } from "../controllers/certificate.controller";
import { authenticateUser } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";
import { validateBody } from "../middlewares/validate";

const router = Router();

router.get("/", authenticateUser, listCourses);
router.get("/:id", authenticateUser, getCourse);
router.post(
  "/",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(createCourseSchema),
  createCourse
);
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(updateCourseSchema),
  updateCourse
);
router.delete("/:id", authenticateUser, authorizeRoles("INSTRUCTOR", "ADMIN"), deleteCourse);
router.post(
  "/:id/publish",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  publishCourse
);

// nested: create module under a course
router.post(
  "/:courseId/modules",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(createModuleSchema),
  createModule
);

// nested: enroll in a course
router.post("/:courseId/enroll", authenticateUser, authorizeRoles("STUDENT"), enroll);

// nested: quizzes
router.post(
  "/:courseId/quizzes",
  authenticateUser,
  authorizeRoles("INSTRUCTOR", "ADMIN"),
  validateBody(createQuizSchema),
  createQuiz
);
router.get("/:courseId/quizzes", authenticateUser, listQuizzes);

// nested: issue certificate (student, when 100% complete)
router.post(
  "/:courseId/certificate",
  authenticateUser,
  authorizeRoles("STUDENT"),
  issueCertificate
);

export default router;
