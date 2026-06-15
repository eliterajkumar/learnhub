import { Request, Response } from "express";
import { Enrollment } from "../models/Enrollment.model";
import { asyncHandler } from "../utils/asyncHandler";
import { getCourseOr404 } from "../utils/ownership";
import { courseProgressFor } from "../utils/progressStats";

/** POST /api/courses/:courseId/enroll  (student) */
export const enroll = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.courseId));
  const existing = await Enrollment.findOne({ userId: req.user!.id, courseId: course._id });
  if (existing) {
    return res.json({ success: true, data: { enrollment: existing } });
  }
  const enrollment = await Enrollment.create({
    userId: req.user!.id,
    courseId: course._id,
  });
  res.status(201).json({ success: true, data: { enrollment } });
});

/** GET /api/my-courses  (student) — enrolled courses + progress percent */
export const myCourses = asyncHandler(async (req: Request, res: Response) => {
  const enrollments = await Enrollment.find({ userId: req.user!.id })
    .populate({ path: "courseId", populate: { path: "instructorId", select: "name" } })
    .sort({ enrolledAt: -1 });
  const data = await Promise.all(
    enrollments
      .filter((e) => e.courseId)
      .map(async (e) => {
        const course = e.courseId as unknown as { _id: unknown };
        const progress = await courseProgressFor(req.user!.id, course._id as never);
        return { enrollment: e, course, progress };
      })
  );
  res.json({ success: true, data: { courses: data } });
});
