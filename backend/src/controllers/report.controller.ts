import { Request, Response } from "express";
import { User } from "../models/User.model";
import { Course } from "../models/Course.model";
import { Enrollment } from "../models/Enrollment.model";
import { Organization } from "../models/Organization.model";
import { TeamMember } from "../models/TeamMember.model";
import { CourseAssignment } from "../models/CourseAssignment.model";
import { asyncHandler } from "../utils/asyncHandler";
import { courseProgressFor } from "../utils/progressStats";

/** GET /api/reports/admin */
export const adminReport = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, admins, instructors, students, managers, totalCourses, published, totalEnrollments] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "ADMIN" }),
      User.countDocuments({ role: "INSTRUCTOR" }),
      User.countDocuments({ role: "STUDENT" }),
      User.countDocuments({ role: "MANAGER" }),
      Course.countDocuments(),
      Course.countDocuments({ status: "published" }),
      Enrollment.countDocuments(),
    ]);
  res.json({
    success: true,
    data: {
      users: { total: totalUsers, admins, instructors, students, managers },
      courses: { total: totalCourses, published, draft: totalCourses - published },
      enrollments: totalEnrollments,
    },
  });
});

/** GET /api/reports/instructor — own courses + enrollment counts + avg progress */
export const instructorReport = asyncHandler(async (req: Request, res: Response) => {
  const courses = await Course.find({ instructorId: req.user!.id }).lean();
  const rows = await Promise.all(
    courses.map(async (c) => {
      const enrollments = await Enrollment.find({ courseId: c._id });
      const progresses = await Promise.all(
        enrollments.map((e) => courseProgressFor(e.userId.toString(), c._id))
      );
      const avg =
        progresses.length === 0
          ? 0
          : Math.round(progresses.reduce((s, p) => s + p.percent, 0) / progresses.length);
      return {
        courseId: c._id,
        title: c.title,
        status: c.status,
        students: enrollments.length,
        avgProgress: avg,
      };
    })
  );
  res.json({
    success: true,
    data: {
      totalCourses: courses.length,
      totalStudents: rows.reduce((s, r) => s + r.students, 0),
      courses: rows,
    },
  });
});

/** GET /api/reports/manager — team members progress across assigned courses */
export const managerReport = asyncHandler(async (req: Request, res: Response) => {
  const org = await Organization.findOne({ ownerId: req.user!.id });
  if (!org) {
    return res.json({ success: true, data: { teamSize: 0, assignedCourses: 0, members: [] } });
  }
  const [members, assignments] = await Promise.all([
    TeamMember.find({ organizationId: org._id }).populate("userId", "name email"),
    CourseAssignment.find({ organizationId: org._id }).populate("courseId", "title"),
  ]);
  const memberRows = await Promise.all(
    members.map(async (m) => {
      const user = m.userId as unknown as { _id: unknown; name: string; email: string };
      const courseProgress = await Promise.all(
        assignments
          .filter((a) => a.courseId)
          .map(async (a) => {
            const course = a.courseId as unknown as { _id: unknown; title: string };
            const p = await courseProgressFor(String(user._id), course._id as never);
            return { courseId: course._id, title: course.title, percent: p.percent };
          })
      );
      return { user: { name: user.name, email: user.email }, courses: courseProgress };
    })
  );
  res.json({
    success: true,
    data: {
      teamSize: members.length,
      assignedCourses: assignments.length,
      members: memberRows,
    },
  });
});
