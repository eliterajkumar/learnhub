import { Request, Response } from "express";
import { z } from "zod";
import { Organization } from "../models/Organization.model";
import { TeamMember } from "../models/TeamMember.model";
import { CourseAssignment } from "../models/CourseAssignment.model";
import { User } from "../models/User.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { getCourseOr404 } from "../utils/ownership";
import { courseProgressFor } from "../utils/progressStats";

export const createOrgSchema = z.object({ name: z.string().min(2, "name too short") });
export const addMemberSchema = z.object({ email: z.string().email("invalid email") });
export const assignCourseSchema = z.object({ courseId: z.string().min(1, "courseId required") });

/** Get the manager's organization (creating an implicit one is not done; must create first). */
const myOrgOr404 = async (userId: string) => {
  const org = await Organization.findOne({ ownerId: userId });
  if (!org) throw new ApiError(404, "No organization. Create one first.");
  return org;
};

/** POST /api/organizations (manager) */
export const createOrganization = asyncHandler(async (req: Request, res: Response) => {
  const existing = await Organization.findOne({ ownerId: req.user!.id });
  if (existing) return res.json({ success: true, data: { organization: existing } });
  const { name } = req.body as z.infer<typeof createOrgSchema>;
  const organization = await Organization.create({ name, ownerId: req.user!.id });
  res.status(201).json({ success: true, data: { organization } });
});

/** GET /api/organizations/me (manager) — org + team members */
export const getMyOrganization = asyncHandler(async (req: Request, res: Response) => {
  const org = await Organization.findOne({ ownerId: req.user!.id });
  if (!org) return res.json({ success: true, data: { organization: null, team: [] } });
  const team = await TeamMember.find({ organizationId: org._id }).populate(
    "userId",
    "name email role avatarUrl"
  );
  res.json({ success: true, data: { organization: org, team } });
});

/** POST /api/organizations/members (manager) — add by email */
export const addTeamMember = asyncHandler(async (req: Request, res: Response) => {
  const org = await myOrgOr404(req.user!.id);
  const { email } = req.body as z.infer<typeof addMemberSchema>;
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "No user with that email");
  const existing = await TeamMember.findOne({ organizationId: org._id, userId: user._id });
  if (existing) return res.json({ success: true, data: { member: existing } });
  const member = await TeamMember.create({ organizationId: org._id, userId: user._id });
  res.status(201).json({ success: true, data: { member } });
});

/** POST /api/organizations/assign-course (manager) */
export const assignCourse = asyncHandler(async (req: Request, res: Response) => {
  const org = await myOrgOr404(req.user!.id);
  const { courseId } = req.body as z.infer<typeof assignCourseSchema>;
  const course = await getCourseOr404(courseId);
  const existing = await CourseAssignment.findOne({
    organizationId: org._id,
    courseId: course._id,
  });
  if (existing) return res.json({ success: true, data: { assignment: existing } });
  const assignment = await CourseAssignment.create({
    organizationId: org._id,
    courseId: course._id,
    assignedBy: req.user!.id,
  });
  res.status(201).json({ success: true, data: { assignment } });
});

/** GET /api/organizations/assigned-courses (manager) */
export const listAssignedCourses = asyncHandler(async (req: Request, res: Response) => {
  const org = await Organization.findOne({ ownerId: req.user!.id });
  if (!org) return res.json({ success: true, data: { courses: [] } });
  const assignments = await CourseAssignment.find({ organizationId: org._id }).populate(
    "courseId",
    "title slug thumbnailUrl status"
  );
  res.json({ success: true, data: { courses: assignments } });
});
