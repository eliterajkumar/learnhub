import { Course, ICourse } from "../models/Course.model";
import { ApiError } from "./ApiError";
import { AuthUser } from "../middlewares/auth.middleware";

/** Load a course or 404. */
export const getCourseOr404 = async (courseId: string): Promise<ICourse> => {
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, "Course not found");
  return course;
};

/** Assert the user owns the course (instructor) or is ADMIN. */
export const assertCourseOwner = (course: ICourse, user: AuthUser): void => {
  if (user.role === "ADMIN") return;
  if (course.instructorId.toString() !== user.id) {
    throw new ApiError(403, "Not your course");
  }
};
