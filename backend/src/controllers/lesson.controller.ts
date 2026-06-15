import { Request, Response } from "express";
import { z } from "zod";
import { Module } from "../models/Module.model";
import { Lesson } from "../models/Lesson.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404, assertCourseOwner } from "../utils/ownership";
import { extractYoutubeId } from "../utils/extractYoutubeId";

export const createLessonSchema = z.object({
  title: z.string().min(2, "title too short"),
  youtubeUrl: z.string().url("invalid url"),
  description: z.string().optional(),
  notes: z.string().optional(),
  duration: z.string().optional(),
  order: z.number().int().optional(),
  isPreview: z.boolean().optional(),
});

export const updateLessonSchema = createLessonSchema.partial();

const assertLessonOwnerByModule = async (moduleId: string, user: Request["user"]) => {
  const mod = await Module.findById(moduleId);
  if (!mod) throw new ApiError(404, "Module not found");
  const course = await getCourseOr404(mod.courseId.toString());
  assertCourseOwner(course, user!);
  return { mod, course };
};

export const createLesson = asyncHandler(async (req: Request, res: Response) => {
  const { mod } = await assertLessonOwnerByModule(String(req.params.moduleId), req.user);
  const body = req.body as z.infer<typeof createLessonSchema>;
  const count = await Lesson.countDocuments({ moduleId: mod._id });
  const lesson = await Lesson.create({
    moduleId: mod._id,
    title: body.title,
    youtubeUrl: body.youtubeUrl,
    youtubeVideoId: extractYoutubeId(body.youtubeUrl),
    description: body.description,
    notes: body.notes,
    duration: body.duration,
    order: body.order ?? count,
    isPreview: body.isPreview ?? false,
  });
  res.status(201).json({ success: true, data: { lesson } });
});

export const updateLesson = asyncHandler(async (req: Request, res: Response) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new ApiError(404, "Lesson not found");
  await assertLessonOwnerByModule(lesson.moduleId.toString(), req.user);
  const body = req.body as z.infer<typeof updateLessonSchema>;
  if (body.youtubeUrl) lesson.youtubeVideoId = extractYoutubeId(body.youtubeUrl);
  Object.assign(lesson, body);
  await lesson.save();
  res.json({ success: true, data: { lesson } });
});

export const deleteLesson = asyncHandler(async (req: Request, res: Response) => {
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw new ApiError(404, "Lesson not found");
  await assertLessonOwnerByModule(lesson.moduleId.toString(), req.user);
  await lesson.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});
