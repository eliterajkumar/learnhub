import { Request, Response } from "express";
import { z } from "zod";
import { Progress } from "../models/Progress.model";
import { Enrollment } from "../models/Enrollment.model";
import { asyncHandler } from "../utils/asyncHandler";
import { courseProgressFor } from "../utils/progressStats";

export const completeSchema = z.object({
  courseId: z.string().min(1, "courseId required"),
  lessonId: z.string().min(1, "lessonId required"),
});

/** POST /api/progress/complete  (student) */
export const completeLesson = asyncHandler(async (req: Request, res: Response) => {
  const { courseId, lessonId } = req.body as z.infer<typeof completeSchema>;
  await Progress.findOneAndUpdate(
    { userId: req.user!.id, lessonId },
    { userId: req.user!.id, courseId, lessonId, completed: true, completedAt: new Date() },
    { upsert: true, new: true }
  );
  const progress = await courseProgressFor(req.user!.id, courseId);
  // auto-complete enrollment when all lessons done
  if (progress.total > 0 && progress.completed >= progress.total) {
    await Enrollment.findOneAndUpdate(
      { userId: req.user!.id, courseId },
      { status: "completed" }
    );
  }
  res.json({ success: true, data: { progress } });
});

/** GET /api/progress/:courseId  (student) */
export const getProgress = asyncHandler(async (req: Request, res: Response) => {
  const courseId = String(req.params.courseId);
  const completedLessons = await Progress.find({
    userId: req.user!.id,
    courseId,
    completed: true,
  }).select("lessonId completedAt");
  const progress = await courseProgressFor(req.user!.id, courseId);
  res.json({
    success: true,
    data: {
      progress,
      completedLessonIds: completedLessons.map((p) => p.lessonId.toString()),
    },
  });
});
