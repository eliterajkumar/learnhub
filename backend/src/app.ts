import express from "express";
import cors from "cors";
import { env } from "./config/env";
import authRoutes from "./routes/auth.routes";
import courseRoutes from "./routes/course.routes";
import moduleRoutes from "./routes/module.routes";
import lessonRoutes from "./routes/lesson.routes";
import progressRoutes from "./routes/progress.routes";
import userRoutes from "./routes/user.routes";
import quizRoutes from "./routes/quiz.routes";
import certificateRoutes from "./routes/certificate.routes";
import organizationRoutes from "./routes/organization.routes";
import reportRoutes from "./routes/report.routes";
import aiRoutes from "./routes/ai.routes";
import { myCourses } from "./controllers/enrollment.controller";
import { authenticateUser } from "./middlewares/auth.middleware";
import { authorizeRoles } from "./middlewares/role.middleware";
import { notFound, errorHandler } from "./middlewares/error.middleware";

export const app = express();
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) =>
  res.json({ success: true, data: { status: "ok" } })
);
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/users", userRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiRoutes);
app.get("/api/my-courses", authenticateUser, authorizeRoles("STUDENT"), myCourses);

app.use(notFound);
app.use(errorHandler);
