import { Request, Response } from "express";
import { z } from "zod";
import { Module } from "../models/Module.model";
import { Lesson } from "../models/Lesson.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404, assertCourseOwner } from "../utils/ownership";

export const createModuleSchema = z.object({
  title: z.string().min(2, "title too short"),
  order: z.number().int().optional(),
});

export const updateModuleSchema = createModuleSchema.partial();

export const createModule = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.courseId));
  assertCourseOwner(course, req.user!);
  const body = req.body as z.infer<typeof createModuleSchema>;
  const count = await Module.countDocuments({ courseId: course._id });
  const mod = await Module.create({
    courseId: course._id,
    title: body.title,
    order: body.order ?? count,
  });
  res.status(201).json({ success: true, data: { module: mod } });
});

export const updateModule = asyncHandler(async (req: Request, res: Response) => {
  const mod = await Module.findById(req.params.id);
  if (!mod) throw new ApiError(404, "Module not found");
  const course = await getCourseOr404(mod.courseId.toString());
  assertCourseOwner(course, req.user!);
  Object.assign(mod, req.body);
  await mod.save();
  res.json({ success: true, data: { module: mod } });
});

export const deleteModule = asyncHandler(async (req: Request, res: Response) => {
  const mod = await Module.findById(req.params.id);
  if (!mod) throw new ApiError(404, "Module not found");
  const course = await getCourseOr404(mod.courseId.toString());
  assertCourseOwner(course, req.user!);
  await Lesson.deleteMany({ moduleId: mod._id });
  await mod.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});
