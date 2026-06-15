import { Request, Response } from "express";
import { Certificate } from "../models/Certificate.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404 } from "../utils/ownership";
import { courseProgressFor } from "../utils/progressStats";

/** POST /api/courses/:courseId/certificate (student) — only when 100% complete */
export const issueCertificate = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.courseId));
  const progress = await courseProgressFor(req.user!.id, String(course._id));
  if (progress.percent < 100) {
    throw new ApiError(400, "Complete the course to earn a certificate");
  }
  const existing = await Certificate.findOne({ userId: req.user!.id, courseId: course._id });
  if (existing) return res.json({ success: true, data: { certificate: existing } });
  const certificate = await Certificate.create({
    userId: req.user!.id,
    courseId: course._id,
    certificateUrl: `/certificates/${req.user!.id}-${course._id}`,
  });
  res.status(201).json({ success: true, data: { certificate } });
});

/** GET /api/certificates (student) */
export const listCertificates = asyncHandler(async (req: Request, res: Response) => {
  const certificates = await Certificate.find({ userId: req.user!.id })
    .populate("courseId", "title slug thumbnailUrl")
    .sort({ issuedAt: -1 });
  res.json({ success: true, data: { certificates } });
});
