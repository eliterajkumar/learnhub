import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: "Route not found" });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  const status = err instanceof ApiError ? err.statusCode : 500;
  const message = err instanceof Error ? err.message : "Server error";
  res.status(status).json({ success: false, error: message });
};
