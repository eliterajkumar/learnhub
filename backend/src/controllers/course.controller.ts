import { Request, Response } from "express";
import { z } from "zod";
import { Course, slugify } from "../models/Course.model";
import { Module } from "../models/Module.model";
import { Lesson } from "../models/Lesson.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404, assertCourseOwner } from "../utils/ownership";

export const createCourseSchema = z.object({
  title: z.string().min(3, "title too short"),
  description: z.string().optional(),
  thumbnailUrl: z.string().url("invalid url").optional(),
  category: z.string().optional(),
});

export const updateCourseSchema = createCourseSchema.partial().extend({
  status: z.enum(["draft", "published"]).optional(),
});

/** GET /api/courses  — ?mine=true (instructor/admin own), else published only. ?category= filter. */
export const listCourses = asyncHandler(async (req: Request, res: Response) => {
  const { mine, category } = req.query;
  const filter: Record<string, unknown> = {};
  if (mine === "true" && req.user) {
    if (req.user.role !== "ADMIN") filter.instructorId = req.user.id;
  } else {
    filter.status = "published";
  }
  if (category) filter.category = category;
  const courses = await Course.find(filter)
    .populate("instructorId", "name email avatarUrl")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { courses } });
});

/** GET /api/courses/:id — course with nested modules -> lessons. */
export const getCourse = asyncHandler(async (req: Request, res: Response) => {
  const course = await Course.findById(req.params.id).populate(
    "instructorId",
    "name email avatarUrl"
  );
  if (!course) throw new ApiError(404, "Course not found");
  const modules = await Module.find({ courseId: course._id }).sort({ order: 1 }).lean();
  const moduleIds = modules.map((m) => m._id);
  const lessons = await Lesson.find({ moduleId: { $in: moduleIds } })
    .sort({ order: 1 })
    .lean();
  const modulesWithLessons = modules.map((m) => ({
    ...m,
    lessons: lessons.filter((l) => l.moduleId.toString() === m._id.toString()),
  }));
  res.json({ success: true, data: { course, modules: modulesWithLessons } });
});

export const createCourse = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as z.infer<typeof createCourseSchema>;
  const course = await Course.create({
    ...body,
    description: body.description ?? "",
    slug: slugify(body.title),
    instructorId: req.user!.id,
    status: "draft",
  });
  res.status(201).json({ success: true, data: { course } });
});

export const updateCourse = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.id));
  assertCourseOwner(course, req.user!);
  Object.assign(course, req.body);
  await course.save();
  res.json({ success: true, data: { course } });
});

export const deleteCourse = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.id));
  assertCourseOwner(course, req.user!);
  const modules = await Module.find({ courseId: course._id }).select("_id");
  const moduleIds = modules.map((m) => m._id);
  await Lesson.deleteMany({ moduleId: { $in: moduleIds } });
  await Module.deleteMany({ courseId: course._id });
  await course.deleteOne();
  res.json({ success: true, data: { deleted: true } });
});

export const publishCourse = asyncHandler(async (req: Request, res: Response) => {
  const course = await getCourseOr404(String(req.params.id));
  assertCourseOwner(course, req.user!);
  course.status = "published";
  await course.save();
  res.json({ success: true, data: { course } });
});
