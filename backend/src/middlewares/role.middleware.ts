import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { Role } from "../models/User.model";

export const authorizeRoles =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, "Forbidden: insufficient role");
    }
    next();
  };
