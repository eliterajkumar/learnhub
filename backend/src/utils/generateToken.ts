import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const generateToken = (userId: string, role: string): string =>
  jwt.sign({ id: userId, role }, env.JWT_SECRET, { expiresIn: "7d" });
