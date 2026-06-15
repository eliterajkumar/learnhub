import { Request, Response } from "express";
import { z } from "zod";
import { User } from "../models/User.model";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

export const updateRoleSchema = z.object({
  role: z.enum(["ADMIN", "INSTRUCTOR", "STUDENT", "MANAGER"]),
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { role, q } = req.query;
  const filter: Record<string, unknown> = {};
  if (role) filter.role = role;
  if (q) filter.$or = [{ name: new RegExp(String(q), "i") }, { email: new RegExp(String(q), "i") }];
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { users } });
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(String(req.params.id));
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: { user } });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body as z.infer<typeof updateRoleSchema>;
  const user = await User.findByIdAndUpdate(
    String(req.params.id),
    { role },
    { new: true }
  );
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: { user } });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  if (String(req.params.id) === req.user!.id) {
    throw new ApiError(400, "Cannot delete yourself");
  }
  const user = await User.findByIdAndDelete(String(req.params.id));
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: { deleted: true } });
});
