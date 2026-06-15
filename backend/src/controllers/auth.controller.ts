import { Request, Response } from "express";
import { z } from "zod";
import { User, hashPassword, Role } from "../models/User.model";
import { generateToken } from "../utils/generateToken";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";

export const registerSchema = z.object({
  name: z.string().min(2, "name too short"),
  email: z.string().email("invalid email"),
  password: z.string().min(6, "password min 6 chars"),
  role: z.enum(["ADMIN", "INSTRUCTOR", "STUDENT", "MANAGER"]).optional(),
});

export const loginSchema = z.object({
  email: z.string().email("invalid email"),
  password: z.string().min(1, "password required"),
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body as z.infer<typeof registerSchema>;
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "Email already registered");
  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: (role as Role) ?? "STUDENT",
  });
  const token = generateToken(user._id.toString(), user.role);
  res.status(201).json({ success: true, data: { token, user } });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid credentials");
  }
  const token = generateToken(user._id.toString(), user.role);
  res.json({ success: true, data: { token, user } });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, data: { user } });
});
