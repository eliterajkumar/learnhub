import { Types } from "mongoose";
import { Module } from "../models/Module.model";
import { Lesson } from "../models/Lesson.model";
import { Progress } from "../models/Progress.model";

/** Total lessons in a course (across all its modules). */
export const countCourseLessons = async (courseId: string | Types.ObjectId): Promise<number> => {
  const modules = await Module.find({ courseId }).select("_id");
  if (modules.length === 0) return 0;
  return Lesson.countDocuments({ moduleId: { $in: modules.map((m) => m._id) } });
};

/** Completed lessons + percent for a user in a course. */
export const courseProgressFor = async (
  userId: string,
  courseId: string | Types.ObjectId
): Promise<{ total: number; completed: number; percent: number }> => {
  const total = await countCourseLessons(courseId);
  const completed = await Progress.countDocuments({ userId, courseId, completed: true });
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, percent };
};
